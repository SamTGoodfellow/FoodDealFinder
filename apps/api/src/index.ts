import Fastify from 'fastify'
import cors from '@fastify/cors'
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod'
import { env } from './env'
import { dealRoutes } from './routes/deals'
import { venueRoutes } from './routes/venues'
import { submissionRoutes } from './routes/submissions'
import { adminRoutes } from './routes/admin'

const app = Fastify({
  logger: env.NODE_ENV !== 'test',
}).withTypeProvider<ZodTypeProvider>()

app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

app.register(cors, { origin: env.CORS_ORIGIN })

app.register(dealRoutes, { prefix: '/api/deals' })
app.register(venueRoutes, { prefix: '/api/venues' })
app.register(submissionRoutes, { prefix: '/api/submissions' })
app.register(adminRoutes, { prefix: '/api/admin' })

app.get('/health', async () => ({ ok: true }))

app.listen({ port: env.PORT, host: '0.0.0.0' }, (err) => {
  if (err) {
    app.log.error(err)
    process.exit(1)
  }
})
