import { z } from 'zod'
import { config } from '../lib/config'
import type { ITool, ToolContext, ToolResult } from './types'

const paramsSchema = z.object({
  waybillId: z.string().min(5),
  courierCode: z.enum(['jne', 'jnt', 'sicepat', 'anteraja', 'pos', 'tiki', 'ninja', 'wahana']),
})

export class ResiTool implements ITool {
  id = 'cek_resi'
  name = 'Cek Resi'
  category = 'logistics' as const

  getSchema() {
    return { params: paramsSchema }
  }

  async execute(rawParams: unknown, _context: ToolContext): Promise<ToolResult> {
    const params = paramsSchema.parse(rawParams)

    const url = `${config.BITESHIP_BASE_URL}/v1/trackings/${encodeURIComponent(params.waybillId)}/couriers/${params.courierCode}`
    const res = await fetch(url, {
      headers: { Authorization: config.BITESHIP_API_KEY },
    })

    const data = await res.json() as any

    if (!res.ok || data.success === false) {
      if (JSON.stringify(data).toLowerCase().includes('balance')) {
        throw new Error('BITESHIP_BALANCE_LOW')
      }
      throw new Error(`Tracking error: ${data.message ?? res.status}`)
    }

    return {
      success: true,
      data: {
        status: data.status,
        history: data.history,
        courier: data.courier,
        link: data.link,
      },
    }
  }

  formatForWA(result: ToolResult): string {
    const { status, history, courier, link } = result.data
    const statusEmoji: Record<string, string> = {
      delivered: '✅', dropping_off: '🚚', picking_up: '📦',
      cancelled: '❌', confirmed: '🟡', allocated: '🔵',
    }
    const emoji = statusEmoji[status] ?? '📍'
    const latest = history?.[history.length - 1]

    let msg = `${emoji} *Status: ${status?.toUpperCase()}*\n`
    msg += `Kurir: ${courier?.company?.toUpperCase() ?? '-'}\n\n`
    if (latest) {
      msg += `_Update terakhir:_\n${latest.note}\n${new Date(latest.updated_at).toLocaleString('id-ID')}\n`
    }
    if (link) msg += `\nTracking lengkap: ${link}`
    return msg
  }
}
