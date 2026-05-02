import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { sql } from 'drizzle-orm'
import { db } from '../db'
import { DEFAULT_SEARCH_RADIUS_KM, DEFAULT_RESULTS_LIMIT, MAX_SEARCH_RADIUS_KM } from '@fdf/shared'

const vibes = [
  'pub_grub', 'bar_bites', 'fancy_dinner', 'casual_dining',
  'fast_food', 'takeaway', 'family_friendly', 'brunch_spot', 'coffee_light_bites',
] as const

const mealPeriods = ['breakfast', 'lunch', 'tea', 'dinner', 'all_day'] as const

const daysOfWeek = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
] as const

const searchQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().min(0.5).max(MAX_SEARCH_RADIUS_KM).default(DEFAULT_SEARCH_RADIUS_KM),
  vibes: z.string().optional().transform(v => v?.split(',').filter(Boolean) as typeof vibes[number][]),
  days: z.string().optional().transform(v => v?.split(',').filter(Boolean) as typeof daysOfWeek[number][]),
  mealPeriods: z.string().optional().transform(v => v?.split(',').filter(Boolean) as typeof mealPeriods[number][]),
  limit: z.coerce.number().min(1).max(100).default(DEFAULT_RESULTS_LIMIT),
  offset: z.coerce.number().min(0).default(0),
})

export const dealRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get('/', { schema: { querystring: searchQuerySchema } }, async (req) => {
    const { lat, lng, radiusKm, vibes: vibeFilter, days, mealPeriods: periodsFilter, limit, offset } = req.query

    // Use raw SQL for the PostGIS proximity query + array overlap filtering
    // ST_MakePoint(lng, lat) — PostGIS uses (x=lng, y=lat)
    const rows = await db.execute(sql`
      SELECT
        d.id,
        d.venue_id,
        d.title,
        d.description,
        d.deal_type,
        d.discount_value,
        d.valid_days,
        d.meal_periods,
        d.vibes,
        d.start_time,
        d.end_time,
        d.valid_from,
        d.valid_until,
        d.is_recurring,
        d.is_verified,
        d.is_active,
        d.source,
        d.source_url,
        d.created_at,
        d.updated_at,
        v.name AS venue_name,
        v.slug AS venue_slug,
        v.address_line1,
        v.address_line2,
        v.city,
        v.postcode,
        v.lat,
        v.lng,
        v.phone,
        v.website,
        ROUND(ST_Distance(
          v.location,
          ST_MakePoint(${lng}, ${lat})::geography
        )::numeric, 0) AS distance_meters
      FROM deals d
      JOIN venues v ON d.venue_id = v.id
      WHERE
        d.is_active = TRUE
        AND ST_DWithin(
          v.location,
          ST_MakePoint(${lng}, ${lat})::geography,
          ${radiusKm * 1000}
        )
        AND (
          ${vibeFilter && vibeFilter.length > 0
            ? sql`d.vibes && ARRAY[${sql.join(vibeFilter.map(v => sql`${v}::vibe`), sql`, `)}]`
            : sql`TRUE`}
        )
        AND (
          ${days && days.length > 0
            ? sql`d.valid_days && ARRAY[${sql.join(days.map(d => sql`${d}::day_of_week`), sql`, `)}]`
            : sql`TRUE`}
        )
        AND (
          ${periodsFilter && periodsFilter.length > 0
            ? sql`d.meal_periods && ARRAY[${sql.join(periodsFilter.map(p => sql`${p}::meal_period`), sql`, `)}]`
            : sql`TRUE`}
        )
      ORDER BY distance_meters ASC
      LIMIT ${limit} OFFSET ${offset}
    `)

    const countRows = await db.execute(sql`
      SELECT COUNT(*)::int AS total
      FROM deals d
      JOIN venues v ON d.venue_id = v.id
      WHERE
        d.is_active = TRUE
        AND ST_DWithin(
          v.location,
          ST_MakePoint(${lng}, ${lat})::geography,
          ${radiusKm * 1000}
        )
    `)

    const deals = rows.map(row => ({
      id: row.id,
      venueId: row.venue_id,
      venue: {
        id: row.venue_id,
        name: row.venue_name,
        slug: row.venue_slug,
        addressLine1: row.address_line1,
        addressLine2: row.address_line2,
        city: row.city,
        postcode: row.postcode,
        lat: parseFloat(row.lat as string),
        lng: parseFloat(row.lng as string),
        phone: row.phone,
        website: row.website,
        country: 'GB',
      },
      title: row.title,
      description: row.description,
      dealType: row.deal_type,
      discountValue: row.discount_value ? parseFloat(row.discount_value as string) : undefined,
      validDays: row.valid_days,
      mealPeriods: row.meal_periods,
      vibes: row.vibes,
      startTime: row.start_time,
      endTime: row.end_time,
      validFrom: row.valid_from,
      validUntil: row.valid_until,
      isRecurring: row.is_recurring,
      isVerified: row.is_verified,
      isActive: row.is_active,
      source: row.source,
      sourceUrl: row.source_url,
      distanceMeters: row.distance_meters ? Number(row.distance_meters) : undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }))

    return {
      deals,
      total: (countRows[0] as any)?.total ?? 0,
      limit,
      offset,
    }
  })

  app.get('/:id', {
    schema: { params: z.object({ id: z.string().uuid() }) },
  }, async (req, reply) => {
    const rows = await db.execute(sql`
      SELECT d.*, v.name AS venue_name, v.slug AS venue_slug,
             v.address_line1, v.address_line2, v.city, v.postcode, v.lat, v.lng,
             v.phone, v.website
      FROM deals d
      JOIN venues v ON d.venue_id = v.id
      WHERE d.id = ${req.params.id}
    `)

    if (!rows[0]) return reply.status(404).send({ error: 'Deal not found' })

    const row = rows[0]
    return {
      id: row.id,
      venueId: row.venue_id,
      venue: {
        id: row.venue_id,
        name: row.venue_name,
        slug: row.venue_slug,
        addressLine1: row.address_line1,
        addressLine2: row.address_line2,
        city: row.city,
        postcode: row.postcode,
        lat: parseFloat(row.lat as string),
        lng: parseFloat(row.lng as string),
        phone: row.phone,
        website: row.website,
        country: 'GB',
      },
      title: row.title,
      description: row.description,
      dealType: row.deal_type,
      discountValue: row.discount_value ? parseFloat(row.discount_value as string) : undefined,
      validDays: row.valid_days,
      mealPeriods: row.meal_periods,
      vibes: row.vibes,
      startTime: row.start_time,
      endTime: row.end_time,
      validFrom: row.valid_from,
      validUntil: row.valid_until,
      isRecurring: row.is_recurring,
      isVerified: row.is_verified,
      isActive: row.is_active,
    }
  })
}
