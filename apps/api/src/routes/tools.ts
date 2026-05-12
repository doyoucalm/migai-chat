import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { toolRegistry } from '../tools/registry'
import { config } from '../lib/config'

const executeSchema = z.object({
  params: z.record(z.unknown()),
})

export async function toolRoutes(app: FastifyInstance) {
  // GET /tools — list all registered tools
  app.get('/tools', async (_req, reply) => {
    return reply.send(
      toolRegistry.list().map(t => ({ id: t.id, name: t.name, category: t.category }))
    )
  })

  // POST /tools/:id/execute
  app.post<{ Params: { id: string } }>(
    '/tools/:id/execute',
    async (req, reply) => {
      const tool = toolRegistry.get(req.params.id)
      if (!tool) return reply.code(404).send({ error: `Tool '${req.params.id}' not found` })

      const { params } = executeSchema.parse(req.body)
      const context = { accountId: config.DEV_TENANT_ID }

      try {
        const result = await tool.execute(params, context)
        return reply.send({
          ...result,
          formatted: tool.formatForWA(result),
        })
      } catch (err: any) {
        if (err.message === 'BITESHIP_BALANCE_LOW') {
          return reply.code(402).send({ error: 'Saldo Biteship habis. Top up di dashboard Biteship.' })
        }
        return reply.code(422).send({ error: err.message })
      }
    }
  )
}
