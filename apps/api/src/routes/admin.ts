import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { eq, desc } from 'drizzle-orm'
import { db } from '../db'
import { communitySubmissions, venues, deals } from '../db/schema'
import { env } from '../env'

// Simple API key auth — swap for proper JWT in production
async function requireAdminKey(req: any, reply: any) {
  const key = req.headers['x-admin-key']
  if (key !== env.ADMIN_API_KEY) {
    return reply.status(401).send({ error: 'Unauthorized' })
  }
}

export const adminRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('preHandler', requireAdminKey)

  app.get('/submissions', {
    schema: {
      querystring: z.object({
        status: z.enum(['pending', 'approved', 'rejected']).default('pending'),
        limit: z.coerce.number().min(1).max(100).default(50),
        offset: z.coerce.number().min(0).default(0),
      }),
    },
  }, async (req) => {
    const { status, limit, offset } = req.query
    const rows = await db
      .select()
      .from(communitySubmissions)
      .where(eq(communitySubmissions.status, status))
      .orderBy(desc(communitySubmissions.createdAt))
      .limit(limit)
      .offset(offset)

    return { submissions: rows, limit, offset }
  })

  const reviewSchema = z.object({
    action: z.enum(['approve', 'reject']),
    reviewerNotes: z.string().max(500).optional(),
    // If approving and it's a new venue, provide geo data
    venueLat: z.number().optional(),
    venueLng: z.number().optional(),
  })

  app.patch('/submissions/:id', {
    schema: {
      params: z.object({ id: z.string().uuid() }),
      body: reviewSchema,
    },
  }, async (req, reply) => {
    const { id } = req.params
    const { action, reviewerNotes, venueLat, venueLng } = req.body

    const [submission] = await db
      .select()
      .from(communitySubmissions)
      .where(eq(communitySubmissions.id, id))
      .limit(1)

    if (!submission) return reply.status(404).send({ error: 'Submission not found' })
    if (submission.status !== 'pending') {
      return reply.status(409).send({ error: 'Submission already reviewed' })
    }

    await db
      .update(communitySubmissions)
      .set({
        status: action === 'approve' ? 'approved' : 'rejected',
        reviewerNotes,
        reviewedAt: new Date(),
      })
      .where(eq(communitySubmissions.id, id))

    if (action === 'approve') {
      let venueId = submission.venueId

      // Create venue if it doesn't exist yet
      if (!venueId && submission.venueName && venueLat && venueLng) {
        const slug = submission.venueName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')

        const [venue] = await db
          .insert(venues)
          .values({
            name: submission.venueName,
            slug: `${slug}-${Date.now()}`,
            addressLine1: submission.venueAddress ?? '',
            city: '',
            postcode: submission.venuePostcode ?? '',
            location: `SRID=4326;POINT(${venueLng} ${venueLat})`,
            lat: venueLat.toString(),
            lng: venueLng.toString(),
          })
          .returning()

        venueId = venue.id
      }

      if (venueId) {
        await db.insert(deals).values({
          venueId,
          title: submission.dealTitle,
          description: submission.dealDescription,
          dealType: submission.dealType ?? 'other',
          discountValue: submission.discountValue,
          validDays: (submission.validDays ?? []) as any,
          mealPeriods: (submission.mealPeriods ?? []) as any,
          vibes: (submission.vibes ?? []) as any,
          startTime: submission.startTime,
          endTime: submission.endTime,
          validFrom: submission.validFrom,
          validUntil: submission.validUntil,
          source: 'community',
          isVerified: true,
        })
      }
    }

    return { status: action === 'approve' ? 'approved' : 'rejected' }
  })
}
