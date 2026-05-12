# Migai Commerce — Architecture

## Stack

- **Frontend:** Next.js 14 + TypeScript + Tailwind + shadcn/ui
- **Backend:** Node.js + Fastify + Prisma
- **Database:** PostgreSQL 15 + pgvector
- **Cache & Queue:** Redis 7 + BullMQ
- **Storage:** MinIO
- **WA:** Evolution API (Phase 1) → Meta Cloud API (Phase 2)
- **Container:** Docker Compose
- **Proxy:** Nginx + Cloudflare

## High-Level Diagram

```
┌─────────────────────────────────────────────────┐
│                CUSTOMER WhatsApp                 │
└────────────────┬────────────────────────────────┘
                  │
┌────────▼────────┐
│    WA Driver    │ (Interchangeable)
│ ┌───────────┐   │
│ │Evolution  │   │ ← Phase 1
│ │MetaCloud  │   │ ← Phase 2
│ └───────────┘   │
└────────┬────────┘
         │ Normalized payload
┌────────▼────────┐
│ Webhook Gateway │
│    + BullMQ    │
└────────┬────────┘
         │
┌────────▼────────────────────────┐
│       Service Layer             │
│  ├─ Conversation               │
│  ├─ Customer                   │
│  ├─ Tools (Registry)            │
│  ├─ Attribution                 │
│  ├─ LP Engine                   │
│  └─ Analytics                   │
└────────┬────────────────────────┘
         │
         ▼ ▼ ▼
┌────────┐ ┌──────────┐ ┌──────────┐
│Postgres│ │  Redis   │ │  MinIO   │
│+vector│ │cache+queue│ │  files   │
└────────┘ └──────────┘ └──────────┘
```

## Multi-Tenant Strategy

- Single database, single schema
- Setiap table tenant-scoped punya `account_id`
- PostgreSQL Row-Level Security enforce isolation di DB level
- Prisma middleware auto-inject `account_id` dari JWT ke setiap query
- Webhook URL pattern: `/webhook/wa/{account_id}` untuk routing tenant

## Driver Pattern (WA Engine)

```typescript
interface IWhatsAppDriver {
  sendText(to: string, text: string): Promise<MessageResult>
  sendMedia(to: string, media: Media): Promise<MessageResult>
  parseWebhook(payload: any): NormalizedMessage
  verifyWebhook(signature: string, body: any): boolean
}

// Implementations
class EvolutionDriver implements IWhatsAppDriver { }
class MetaCloudDriver implements IWhatsAppDriver { }

// Factory pilih driver berdasarkan tenant config
const driver = DriverFactory.create(account.wa_provider)
Swap driver = ganti config, ga ubah service layer.
```

## Tool Registry Pattern

```typescript
interface ITool {
  id: string
  name: string
  category: 'sales' | 'logistics' | 'finance' | 'custom'
  getSchema(): ToolSchema
  execute(params, context): Promise<ToolResult>
  formatForWA(result): string
}

ToolRegistry.register(new QuotationTool())
ToolRegistry.register(new InvoiceTool())
ToolRegistry.register(new ShippingRateTool())
Tool baru = 1 file plugin, auto-available di UI + API + AI function calling.
```

## Folder Structure

```
migai-chat/
├── apps/
│   ├── web/                 # CRM Dashboard
│   ├── lp/                  # LP Renderer (Edge)
│   └── api/                 # Backend Fastify
│       └── src/
│           ├── engines/     # WA drivers
│           ├── modules/      # Business logic
│           ├── tools/       # Tool registry + plugins
│           ├── jobs/        # BullMQ workers
│           ├── webhooks/    # Webhook handlers
│           └── middleware/  # Auth, tenant, etc
├── prisma/
└── docker-compose.yml
```

## Database Schema (Core)

- accounts (tenant root)
- users (per tenant agents)
- wa_instances (credentials per tenant, encrypted)
- customers (with source_tag, attribution fields)
- conversations (linked to lp_session, meta_ad)
- messages (with wa_message_id for idempotency)
- landing_pages + lp_sessions + lp_events
- products, orders, order_items
- templates, tags, customer_tags
- message_embeddings, ai_knowledge_chunks (pgvector)
- audit_logs

## Security

- JWT auth + refresh token rotation
- RBAC: Admin / Supervisor / Agent
- Client credentials encrypted AES-256 at rest
- Webhook signature verification per tenant
- Row-Level Security enforced at DB
- Rate limiting per endpoint + per tenant
- HTTPS only (TLS 1.2+)
- PII masking di logs

## Performance Targets

- API response: < 200ms p95
- Webhook processing: < 100ms (queue async)
- LP load: < 1.5s di 3G
- Real-time chat latency: < 500ms
- Uptime: 99.5%

## Phase Migration

- **Phase 1 (now):** Evolution API for dev/pilot
- **Phase 2 (after Meta approval):** Add Meta Cloud driver, swap per tenant via config
- **Phase 3 (future):** AI Layer active (RAG, scoring, suggested reply)