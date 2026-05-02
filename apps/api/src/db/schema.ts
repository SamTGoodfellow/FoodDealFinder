import {
  pgTable,
  pgEnum,
  uuid,
  text,
  boolean,
  timestamp,
  time,
  date,
  numeric,
  customType,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// PostGIS geography type (stored as WKT for input, returned as WKB from DB)
const geography = customType<{ data: string }>({
  dataType() {
    return 'geography(POINT, 4326)'
  },
})

export const vibeEnum = pgEnum('vibe', [
  'pub_grub',
  'bar_bites',
  'fancy_dinner',
  'casual_dining',
  'fast_food',
  'takeaway',
  'family_friendly',
  'brunch_spot',
  'coffee_light_bites',
])

export const mealPeriodEnum = pgEnum('meal_period', [
  'breakfast',
  'lunch',
  'tea',
  'dinner',
  'all_day',
])

export const dayOfWeekEnum = pgEnum('day_of_week', [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
])

export const dealTypeEnum = pgEnum('deal_type', [
  'percentage_off',
  'fixed_price',
  'bogof',
  'set_menu',
  'happy_hour',
  'other',
])

export const submissionStatusEnum = pgEnum('submission_status', [
  'pending',
  'approved',
  'rejected',
])

export const venues = pgTable('venues', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  addressLine1: text('address_line1').notNull(),
  addressLine2: text('address_line2'),
  city: text('city').notNull(),
  postcode: text('postcode').notNull(),
  country: text('country').notNull().default('GB'),
  // stored as 'SRID=4326;POINT(lng lat)' — PostGIS handles the rest
  location: geography('location').notNull(),
  lat: numeric('lat', { precision: 10, scale: 7 }).notNull(),
  lng: numeric('lng', { precision: 10, scale: 7 }).notNull(),
  phone: text('phone'),
  website: text('website'),
  googlePlaceId: text('google_place_id').unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const deals = pgTable('deals', {
  id: uuid('id').primaryKey().defaultRandom(),
  venueId: uuid('venue_id')
    .notNull()
    .references(() => venues.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description'),
  dealType: dealTypeEnum('deal_type').notNull(),
  discountValue: numeric('discount_value', { precision: 5, scale: 2 }),
  // arrays stored as PostgreSQL native arrays
  validDays: dayOfWeekEnum('valid_days').array().notNull(),
  mealPeriods: mealPeriodEnum('meal_periods').array().notNull(),
  vibes: vibeEnum('vibes').array().notNull(),
  startTime: time('start_time'),
  endTime: time('end_time'),
  validFrom: date('valid_from'),
  validUntil: date('valid_until'),
  isRecurring: boolean('is_recurring').notNull().default(true),
  isVerified: boolean('is_verified').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  source: text('source'),
  sourceUrl: text('source_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const communitySubmissions = pgTable('community_submissions', {
  id: uuid('id').primaryKey().defaultRandom(),
  venueId: uuid('venue_id').references(() => venues.id),
  venueName: text('venue_name'),
  venueAddress: text('venue_address'),
  venuePostcode: text('venue_postcode'),
  dealTitle: text('deal_title').notNull(),
  dealDescription: text('deal_description'),
  dealType: dealTypeEnum('deal_type'),
  discountValue: numeric('discount_value', { precision: 5, scale: 2 }),
  validDays: dayOfWeekEnum('valid_days').array(),
  mealPeriods: mealPeriodEnum('meal_periods').array(),
  vibes: vibeEnum('vibes').array(),
  startTime: time('start_time'),
  endTime: time('end_time'),
  validFrom: date('valid_from'),
  validUntil: date('valid_until'),
  submitterEmail: text('submitter_email'),
  submitterName: text('submitter_name'),
  status: submissionStatusEnum('status').notNull().default('pending'),
  reviewerNotes: text('reviewer_notes'),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const venuesRelations = relations(venues, ({ many }) => ({
  deals: many(deals),
}))

export const dealsRelations = relations(deals, ({ one }) => ({
  venue: one(venues, { fields: [deals.venueId], references: [venues.id] }),
}))
