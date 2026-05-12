import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { evolutionDriver } from '../engines/evolution-driver'
import { prisma } from '../lib/prisma'
import { config } from '../lib/config'

const sendSchema = z.object({
  to: z.string().min(10),
  text: z.string().min(1).max(4096),
})

export async function messageRoutes(app: FastifyInstance) {
  // GET /messages — latest 50 from dev-tenant
  app.get('/messages', async (_req, reply) => {
    const messages = await prisma.message.findMany({
      where: { accountId: config.DEV_TENANT_ID },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    return reply.send(messages)
  })

  // POST /messages/send
  app.post('/messages/send', async (req, reply) => {
    const body = sendSchema.parse(req.body)
    const result = await evolutionDriver.sendText(body.to, body.text)

    await prisma.message.create({
      data: {
        waMessageId: result.waMessageId,
        accountId: config.DEV_TENANT_ID,
        fromNumber: 'me',
        text: body.text,
        direction: 'outbound',
      },
    })

    return reply.send(result)
  })
}
