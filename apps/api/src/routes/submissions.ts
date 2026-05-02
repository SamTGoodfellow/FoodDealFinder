import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { db } from '../db'
import { communitySubmissions } from '../db/schema'

const vibeEnum = z.enum([
  'pub_grub', 'bar_bites', 'fancy_dinner', 'casual_dining',
  'fast_food', 'takeaway', 'family_friendly', 'brunch_spot', 'coffee_light_bites',
])
const mealPeriodEnum = z.enum(['breakfast', 'lunch', 'tea', 'dinner', 'all_day'])
const dayOfWeekEnum = z.enum([
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
])
const dealTypeEnum = z.enum([
  'percentage_off', 'fixed_price', 'bogof', 'set_menu', 'happy_hour', 'other',
])

const submitSchema = z.object({
  venueId: z.string().uuid().optional(),
  venueName: z.string().min(1).max(200).optional(),
  venueAddress: z.string().max(500).optional(),
  venuePostcode: z.string().regex(/^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i, 'Invalid UK postcode').optional(),
  dealTitle: z.string().min(3).max(200),
  dealDescription: z.string().max(1000).optional(),
  dealType: dealTypeEnum.optional(),
  discountValue: z.number().positive().optional(),
  validDays: z.array(dayOfWeekEnum).min(1).optional(),
  mealPeriods: z.array(mealPeriodEnum).min(1).optional(),
  vibes: z.array(vibeEnum).min(1).max(4).optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  endTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  validFrom: z.string().date().optional(),
  validUntil: z.string().date().optional(),
  submitterEmail: z.string().email().optional(),
  submitterName: z.string().max(100).optional(),
})

export const submissionRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post('/', { schema: { body: submitSchema } }, async (req, reply) => {
    const body = req.body

    // Require either a venueId or basic venue info
    if (!body.venueId && !body.venueName) {
      return reply.status(400).send({ error: 'Provide either venueId or venueName' })
    }

    const [submission] = await db
      .insert(communitySubmissions)
      .values({
        venueId: body.venueId,
        venueName: body.venueName,
        venueAddress: body.venueAddress,
        venuePostcode: body.venuePostcode?.toUpperCase(),
        dealTitle: body.dealTitle,
        dealDescription: body.dealDescription,
        dealType: body.dealType,
        discountValue: body.discountValue?.toString(),
        validDays: body.validDays as any,
        mealPeriods: body.mealPeriods as any,
        vibes: body.vibes as any,
        startTime: body.startTime,
        endTime: body.endTime,
        validFrom: body.validFrom,
        validUntil: body.validUntil,
        submitterEmail: body.submitterEmail,
        submitterName: body.submitterName,
      })
      .returning()

    return reply.status(201).send({ id: submission.id, status: 'pending' })
  })
}
