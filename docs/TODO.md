# Migai Chat — TODO

**Phase:** 1 (Evolution API track)
**Sprint:** 1 — Foundation
**Last updated:** 11 Mei 2026

## 🎯 Current Sprint: Foundation

- [ ] Provision VPS staging (Ubuntu 22.04, 4GB RAM)
- [ ] Setup Docker + Docker Compose
- [ ] Setup Cloudflare DNS untuk `api.migai.id` & `app.migai.id`
- [ ] Deploy stack: Postgres + pgvector, Redis, MinIO, Nginx
- [ ] Init Prisma + schema core (accounts, users, customers, conversations, messages)
- [ ] Implement Row-Level Security policies
- [ ] Implement auth: JWT + refresh token + RBAC
- [ ] Implement Prisma middleware untuk auto-inject `account_id`
- [ ] Setup encryption helper (AES-256) untuk credentials
- [ ] Create base Fastify app + health check endpoint
- [ ] Setup Sentry + structured logging
- [ ] Deploy Evolution API container
- [ ] Test Evolution: create instance, scan QR, send/receive

## 🔜 Next Sprint: WA Engine

- [ ] Define `IWhatsAppDriver` interface
- [ ] Implement `EvolutionDriver`
- [ ] Implement webhook normalizer (Evolution → internal format)
- [ ] Implement `/webhook/wa/:accountId` endpoint
- [ ] Webhook signature verification
- [ ] Message idempotency check (via `wa_message_id`)
- [ ] BullMQ job: process incoming message
- [ ] BullMQ job: send outbound message
- [ ] Test end-to-end: real WA → webhook → DB → UI display

## 📋 Backlog (Prioritized)

### CRM Core
- [ ] 3-panel UI layout
- [ ] Contact list panel (with filter, search)
- [ ] Chat window (bubbles, timestamp, status)
- [ ] Customer 360 panel
- [ ] Real-time updates (Socket.io)

### Tools
- [x] Tool Registry pattern (Sprint 0)
- [x] Cek Ongkir — Biteship rates API (Sprint 0)
- [x] Cek Resi — Biteship tracking API (Sprint 0, butuh saldo)
- [ ] Itungkur (quotation builder)
- [ ] Invoice PDF generator (Puppeteer)

### Multi-Agent
- [ ] Agent online/offline tracking
- [ ] Auto-assign (round-robin)
- [ ] Manual transfer chat
- [ ] Supervisor monitor mode
- [ ] SLA timer

### Template Manager
- [ ] CRUD template
- [ ] Variabel dinamis ({{nama}}, dll)
- [ ] Auto-fill dari Customer 360
- [ ] Preview before send

### Daily Order Board
- [ ] Kanban: New → Proses → Kirim → Selesai
- [ ] Drag-drop status update
- [ ] Filter & search

### LP Engine
- [ ] LP builder UI (block-based)
- [ ] LP renderer (Edge runtime)
- [ ] Built-in tracker (session, UTM, events)
- [ ] Session API
- [ ] Auto-inject session_id ke `wa.me` link

### Attribution
- [ ] Parse `[ref:sess_xxx]` dari pesan pertama
- [ ] Auto-tag conversation dengan source
- [ ] Link `lp_session_id` ke `conversation`

### Analytics
- [ ] Daily chat dashboard
- [ ] Conversion funnel
- [ ] Ghosting analysis
- [ ] Source attribution view

### AI-Ready (Passive)
- [ ] pgvector setup
- [ ] Embedding background job
- [ ] `learning_samples` table ready
- [ ] `ai_knowledge_chunks` table ready
- [ ] No UI yet

## ⏳ Parallel Track (Meta Verification)

External wait, not blocking development:
- [ ] BM Migai Business Verification — submitted ⏳
- [ ] BM Astare Business Verification — pending
- [ ] Meta App Review — submitted ⏳
- [ ] WABA display name approval — pending

## ✅ Done

(Empty for now — update as tasks complete)

## 🐛 Known Issues

(Track bugs here as they appear)

## 📝 Notes

- Sprint = 1 minggu kerja
- Update file ini setiap akhir sprint
- Tasks done → pindahin ke section Done dengan tanggal
- Blocker → flag dengan ⚠ dan kasih konteks