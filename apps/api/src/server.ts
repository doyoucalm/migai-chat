import 'dotenv/config'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import { config } from './lib/config'
import { waWebhookRoutes } from './webhooks/wa-webhook'
import { messageRoutes } from './routes/messages'
import { toolRoutes } from './routes/tools'
import { evolutionDriver } from './engines/evolution-driver'

const app = Fastify({ logger: true })

async function bootstrap() {
  await app.register(cors, { origin: true })

  // Health check
  app.get('/health', async () => {
    const evolutionStatus = await evolutionDriver.getInstanceStatus()
    return {
      status: 'ok',
      evolution: evolutionStatus,
      instance: config.EVOLUTION_INSTANCE,
    }
  })

  await app.register(waWebhookRoutes)
  await app.register(messageRoutes)
  await app.register(toolRoutes)

  await app.listen({ port: config.PORT, host: '0.0.0.0' })
  app.log.info(`Migai API running on port ${config.PORT}`)
}

bootstrap().catch(err => {
  console.error(err)
  process.exit(1)
})
