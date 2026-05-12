# CLAUDE.md — Migai Chat Context

## Project Overview

Migai Chat adalah multi-tenant Hybrid Commerce Platform untuk seller e-commerce Indonesia. Menyatukan WhatsApp CRM, Meta Ads integration, dan Landing Page engine dalam satu loop tertutup.

**Business Model:** Migai jadi developer/partner di Business Manager client. Bukan BSP. Client own WABA & Meta Ads, bayar Meta langsung. Migai charge platform fee.

**Current Phase:** Phase 1 — Build dengan Evolution API sambil nunggu Meta verification (3-6 minggu).

**First Pilot Tenant:** Astare (bisnis cermin).

## Tech Stack

- Frontend: Next.js 14 + TypeScript + Tailwind + shadcn/ui
- Backend: Node.js + Fastify + Prisma
- DB: PostgreSQL 15 + pgvector
- Queue: Redis + BullMQ
- WA: Evolution API (now) → Meta Cloud API (later)
- Container: Docker Compose

## Code Conventions

- **TypeScript strict mode** wajib
- **Async/await**, no `.then()` chains
- **Named exports** preferred, no default export kecuali Next.js page/layout
- **Error handling**: throw typed errors, catch di middleware
- **Validation**: Zod schema untuk semua input (API + form)
- **Naming**:
  - Files: `kebab-case.ts`
  - Classes: `PascalCase`
  - Functions/vars: `camelCase`
  - Constants: `SCREAMING_SNAKE_CASE`
  - DB tables: `snake_case`

## Architecture Patterns

- **Driver Pattern** untuk WA Engine (Evolution / Meta Cloud swappable)
- **Tool Registry Pattern** untuk operational tools (extensible plugin-style)
- **Repository Pattern** untuk data access (via Prisma)
- **Service Layer** untuk business logic (testable, isolated)
- **Multi-tenant** via PostgreSQL RLS + middleware injection `account_id`

## Critical Rules

1. **Never bypass tenant filter.** Setiap query DB harus scoped by `account_id`. Middleware Prisma enforce ini, tapi tetap verify di code.

2. **Webhook idempotency.** Pakai `wa_message_id` sebagai unique key. Webhook bisa di-retry by provider, handle gracefully.

3. **Encrypted credentials.** Token Meta/WA/Ads tenant disimpan AES-256 encrypted. Decrypt on-demand in memory only. Never log decrypted values.

4. **Async heavy ops.** PDF generation, embedding, Meta sync — semua via BullMQ queue. Webhook handler return < 100ms.

5. **No hard-coded business logic per tenant.** Use config tables atau feature flags.

## File Structure Reference

```
apps/api/src/
├── engines/     # WA drivers (Evolution, MetaCloud)
├── modules/     # Business domain (conversation, customer, etc)
├── tools/        # Tool Registry + implementations
├── jobs/        # BullMQ workers
├── webhooks/     # Webhook handlers
├── middleware/  # auth, tenant, rate-limit
└── lib/         # shared utils (prisma, redis, encryption)
```

## Phase 1 Constraints (Evolution API)

- **No CTWA attribution** dari payload (Evolution ga support). Attribution via LP session ID di `wa.me` link.
- **No template approval flow.** Templates jalan sebagai plain text via Evolution.
- **No 24h service window restriction.** Bisa kirim kapan aja (tapi tetap respect WA ToS).
- **Manual session management.** Evolution pakai QR scan, harus monitor disconnect.

## What's IN scope (Phase 1)

- 3-panel CRM UI
- Multi-agent + assign + transfer
- Customer 360
- Tool Registry + Itungkur + Invoice + Ongkir + Resi
- Template manager (lokal, ga submit ke Meta yet)
- Daily Order Board
- LP Engine + tracker + attribution
- Analytics dashboard
- Multi-tenant foundation
- AI-ready DB tables (passive)

## What's OUT scope (Phase 1)

- Meta Cloud API integration (Phase 2)
- CAPI push to Meta Pixel (Phase 2)
- Meta Ads dashboard pull (Phase 2)
- AI features active (Phase 3)
- Embedded Signup (not needed — manual onboarding cukup)
- Shopee API integration (out of scope entirely)

## When Coding, Always

- Check `account_id` scope on every query
- Validate input dengan Zod sebelum service call
- Wrap async ops dengan typed try/catch
- Add audit log untuk action sensitif
- Write JSDoc untuk fungsi public/service
- Test webhook handlers dengan sample real payload (Evolution format)

## Common Pitfalls

- ❌ Query Prisma tanpa middleware → bypass tenant isolation
- ❌ Log payload mentah → expose PII / credentials
- ❌ Sync HTTP call ke external API di webhook handler → timeout
- ❌ Generate PDF di main thread → block event loop
- ❌ Hardcode RajaOngkir / OpenAI API key → leak credentials

## External APIs Used

- **Evolution API** — WA gateway (self-host)
- **Biteship** — shipping rates (free) + tracking (prepaid balance) + order creation (Phase 2). Per-tenant API key. Rates API free, tracking ~Rp 200-500/call dari saldo.
- **OpenAI** — embeddings (Phase 1 passive, Phase 3 active)
- **MinIO** — file storage (LP assets, invoices)
- **Meta Cloud API** — future (Phase 2)
- **Meta Marketing API** — future (Phase 2)
- **Meta Conversion API** — future (Phase 2)

## Helpful Context Files

- `docs/ARCHITECTURE.md` — system design + patterns
- `docs/TODO.md` — current sprint tasks
- `prisma/schema.prisma` — full DB schema
- `.env.example` — required config