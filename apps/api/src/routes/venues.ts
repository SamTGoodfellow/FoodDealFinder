import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '../db'
import { venues, deals } from '../db/schema'

export const venueRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get('/:slug', {
    schema: { params: z.object({ slug: z.string() }) },
  }, async (req, reply) => {
    const venue = await db.query.venues.findFirst({
      where: eq(venues.slug, req.params.slug),
      with: { deals: { where: eq(deals.isActive, true) } },
    })

    if (!venue) return reply.status(404).send({ error: 'Venue not found' })
    return venue
  })
}
