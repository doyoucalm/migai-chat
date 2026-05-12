import type { FastifyInstance } from 'fastify'
import { evolutionDriver } from '../engines/evolution-driver'
import { prisma } from '../lib/prisma'

export async function waWebhookRoutes(app: FastifyInstance) {
  app.post<{ Params: { accountId: string } }>(
    '/webhook/wa/:accountId',
    async (req, reply) => {
      // ACK immediately — always < 100ms
      reply.code(200).send({ ok: true })

      const { accountId } = req.params
      const payload = req.body as any

      // Filter noise events — only process messages.upsert
      const event = payload.event ?? payload.type
      if (event !== 'messages.upsert') return

      const msg = evolutionDriver.parseWebhook(payload, accountId)
      if (!msg || !msg.waMessageId) return

      try {
        // Idempotency: skip if already processed
        const exists = await prisma.message.findUnique({
          where: { waMessageId: msg.waMessageId },
          select: { id: true },
        })
        if (exists) return

        await prisma.message.create({
          data: {
            waMessageId: msg.waMessageId,
            accountId: msg.accountId,
            fromNumber: msg.from,
            text: msg.text,
            direction: 'inbound',
            createdAt: new Date(msg.timestamp * 1000),
          },
        })
      } catch (err) {
        app.log.error({ err, waMessageId: msg.waMessageId }, 'webhook save failed')
      }
    }
  )
}
