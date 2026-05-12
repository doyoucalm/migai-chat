import { config } from '../lib/config'

export interface NormalizedMessage {
  waMessageId: string
  from: string
  text: string
  timestamp: number
  instance: string
  accountId: string
}

export interface MessageResult {
  waMessageId: string
  status: string
}

export class EvolutionDriver {
  private baseUrl = config.EVOLUTION_API_URL
  private apiKey = config.EVOLUTION_API_KEY
  private instance = config.EVOLUTION_INSTANCE

  private get headers() {
    return {
      apikey: this.apiKey,
      'Content-Type': 'application/json',
    }
  }

  async sendText(to: string, text: string): Promise<MessageResult> {
    const res = await fetch(`${this.baseUrl}/message/sendText/${this.instance}`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({ number: to, text }),
    })

    if (!res.ok) {
      const err = await res.text()
      throw new Error(`Evolution sendText failed ${res.status}: ${err}`)
    }

    const data = await res.json() as any
    return {
      waMessageId: data.key?.id ?? data.id ?? 'unknown',
      status: 'sent',
    }
  }

  // Normalize Evolution webhook payload → internal format
  parseWebhook(payload: any, accountId: string): NormalizedMessage | null {
    // Only handle messages.upsert events
    const event = payload.event ?? payload.type
    if (event !== 'messages.upsert') return null

    const msg = payload.data?.messages?.[0] ?? payload.data
    if (!msg) return null

    // Skip outbound messages
    if (msg.key?.fromMe) return null

    const text =
      msg.message?.conversation ??
      msg.message?.extendedTextMessage?.text ??
      msg.message?.listResponseMessage?.title ??
      null

    if (!text) return null

    return {
      waMessageId: msg.key?.id ?? '',
      from: msg.key?.remoteJid?.replace('@s.whatsapp.net', '') ?? '',
      text,
      timestamp: msg.messageTimestamp ?? Math.floor(Date.now() / 1000),
      instance: payload.instance ?? this.instance,
      accountId,
    }
  }

  async getInstanceStatus(): Promise<string> {
    try {
      const res = await fetch(
        `${this.baseUrl}/instance/connectionState/${this.instance}`,
        { headers: this.headers }
      )
      if (!res.ok) return 'unknown'
      const data = await res.json() as any
      return data.instance?.state ?? 'unknown'
    } catch {
      return 'error'
    }
  }
}

export const evolutionDriver = new EvolutionDriver()
