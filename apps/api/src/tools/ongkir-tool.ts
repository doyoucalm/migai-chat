import { z } from 'zod'
import { config } from '../lib/config'
import type { ITool, ToolContext, ToolResult } from './types'

const paramsSchema = z.object({
  originPostalCode: z.string().regex(/^\d{5}$/, 'Kode pos 5 digit'),
  destinationPostalCode: z.string().regex(/^\d{5}$/, 'Kode pos 5 digit'),
  weight: z.number().int().min(1).max(30000),
  couriers: z.array(z.string()).default(['jne', 'jnt', 'sicepat', 'anteraja']),
  itemValue: z.number().int().min(1000).default(100000),
})

export class OngkirTool implements ITool {
  id = 'cek_ongkir'
  name = 'Cek Ongkir'
  category = 'logistics' as const

  getSchema() {
    return { params: paramsSchema }
  }

  async execute(rawParams: unknown, _context: ToolContext): Promise<ToolResult> {
    const params = paramsSchema.parse(rawParams)

    const res = await fetch(`${config.BITESHIP_BASE_URL}/v1/rates/couriers`, {
      method: 'POST',
      headers: {
        Authorization: config.BITESHIP_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        origin_postal_code: params.originPostalCode,
        destination_postal_code: params.destinationPostalCode,
        couriers: params.couriers.join(','),
        items: [{
          name: 'Item',
          value: params.itemValue,
          weight: params.weight,
          quantity: 1,
        }],
      }),
    })

    if (!res.ok) {
      const err = await res.text()
      throw new Error(`Biteship rates error ${res.status}: ${err}`)
    }

    const data = await res.json() as any
    return { success: true, data: { pricing: data.pricing ?? [] } }
  }

  formatForWA(result: ToolResult): string {
    const pricing = result.data.pricing as Array<{
      courier_name: string
      courier_service_name: string
      price: number
      duration: string
    }>

    if (!pricing?.length) return '⚠️ Tidak ada layanan tersedia untuk rute ini.'

    const lines = pricing
      .slice(0, 8)
      .map(s => `• ${s.courier_name} ${s.courier_service_name}: Rp${s.price.toLocaleString('id-ID')} (${s.duration})`)

    return `📦 *Estimasi Ongkir*\n\n${lines.join('\n')}\n\n_Harga dapat berubah sesuai kebijakan kurir._`
  }
}
