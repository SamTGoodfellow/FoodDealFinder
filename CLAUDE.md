# FoodDealFinder

UK-focused app for discovering restaurant, pub, and takeaway deals — filtered by vibe, day, and meal period.

## Architecture

Monorepo (pnpm workspaces + Turborepo):

```
apps/
  api/      Fastify REST API (Node.js + Drizzle ORM + PostGIS)
  web/      Next.js 15 web app (App Router + Tailwind CSS)
  mobile/   Expo 52 mobile app (Expo Router)
packages/
  shared/   TypeScript types & constants shared across all apps
```

## Quick start

```bash
cp .env.example .env          # fill in values
docker compose up -d          # starts PostgreSQL + PostGIS
pnpm install
psql $DATABASE_URL -f apps/api/src/db/migrations/0001_initial.sql
pnpm dev                      # starts all apps concurrently
```

Ports: API → 3001 | Web → 3000 | Mobile → Expo DevTools

## Key design decisions

### Database schema

- **venues** — physical locations with a PostGIS `geography(POINT, 4326)` column for proximity queries
- **deals** — linked to a venue; stores `valid_days[]`, `meal_periods[]`, `vibes[]` as PostgreSQL native enum arrays
- **community_submissions** — moderation queue; approved submissions become `deals` entries
- GIN indexes on array columns for fast `&&` (overlap) filtering

### Data flow

- **Scraper** (not yet built): writes to `deals` with `source='scrape'`, `is_verified=false`
- **Community**: POST `/api/submissions` → admin reviews → approved submissions write to `deals`
- **Admin auth**: simple `x-admin-key` header for MVP; swap for JWT/OAuth before going public

### Geo queries

All proximity searches use PostGIS `ST_DWithin` (uses the GIST index) and `ST_Distance` for ordering.
**Important**: PostGIS `ST_MakePoint(lng, lat)` — X=longitude, Y=latitude.

### Vibes

9 defined vibes in `@fdf/shared/constants.ts`. Adding a new vibe requires:
1. Add to the `Vibe` type in `packages/shared/src/types.ts`
2. Add to `VIBES` constant in `packages/shared/src/constants.ts`
3. Add to the `vibeEnum` in `apps/api/src/db/schema.ts`
4. Run a DB migration to update the PostgreSQL enum

### Geocoding

Web: [postcodes.io](https://api.postcodes.io) — free, no API key, UK postcodes only.
For broader location search (city names), integrate Google Maps Geocoding API or Nominatim.

### Maps

Web: Leaflet + OpenStreetMap (no API key required).
Mobile: `react-native-maps` (Google Maps on Android, Apple Maps on iOS).

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/deals` | Search deals by location + filters |
| GET | `/api/deals/:id` | Single deal |
| GET | `/api/venues/:slug` | Venue detail with its deals |
| POST | `/api/submissions` | Submit a community deal |
| GET | `/api/admin/submissions` | List submissions (admin) |
| PATCH | `/api/admin/submissions/:id` | Approve or reject (admin) |
| GET | `/health` | Health check |

### Deal search query params

`lat`, `lng` (required), `radiusKm` (default 5, max 25), `vibes` (comma-separated), `days` (comma-separated), `mealPeriods` (comma-separated), `limit` (default 20), `offset` (default 0)

## Environment variables

See `.env.example`. The `NEXT_PUBLIC_API_URL` is used by the web app client-side; `EXPO_PUBLIC_API_URL` by the mobile app.

## Adding a scraper

Create `apps/scraper/` as a separate Node.js service. It should:
1. Fetch deal pages (use Playwright for JS-heavy sites)
2. Parse deal data into the `Deal` shape
3. Geocode venue postcodes via postcodes.io
4. Upsert into `venues` and `deals` tables with `source='scrape'`

## Rebrand to Dealicious

If rebranding: update `name` in root `package.json`, `apps/web/app/layout.tsx`, `apps/mobile/app.json`, and the Tailwind brand colour in `apps/web/tailwind.config.ts`.
