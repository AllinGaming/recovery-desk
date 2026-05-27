# Open Source Architecture

This document explains how to build Revenue Recovery Desk with as much open-source software as practical.

## Short Answer

Yes, the product needs:

- a frontend dashboard
- a backend API
- a database
- background workers
- webhook handlers
- communications integrations
- optional AI inference service
- admin and observability tools

The backend matters most. It owns webhook ingestion, deduplication, opt-outs, lead state, workflow decisions, scheduling, reporting, and audit logs.

## What Can Be Open Source

These parts can be fully open source:

- web app framework
- dashboard UI
- backend API
- database
- ORM
- job queue
- authentication
- admin tooling
- local development
- observability
- LLM inference if using local models
- workflow logic
- tests
- deployment scripts

## What Cannot Be Purely Open Source

Phone and SMS access require connection to carrier networks. Even if the app is open source, production calling and texting need one of:

- Twilio, Telnyx, SignalWire, Plivo, or similar API provider
- SIP trunk provider plus Asterisk or FreeSWITCH
- another regulated telephony provider

For speed, use Twilio or Telnyx first. If the product later needs more control or lower cost, evaluate Asterisk or FreeSWITCH with a SIP trunk.

Email also usually needs a provider for deliverability. The app can use open-source email libraries, but production sending normally goes through a service or SMTP provider.

## Recommended Open-Source-First Stack

### Application

Use a full-stack TypeScript app:

- Next.js
- React
- TypeScript

Why:

- one codebase for dashboard and API routes
- easy admin UI
- good deployment options
- enough backend capability for the MVP

Alternative:

- Fastify or NestJS backend plus React/Vite frontend

Use the split backend/frontend only if the app grows beyond what Next.js can comfortably handle.

### Database

Use:

- Postgres
- Prisma or Drizzle

Recommendation:

- Prisma for speed and migration clarity.
- Drizzle if tighter SQL control and lighter abstractions matter more.

### Queue And Workers

Use:

- Redis
- BullMQ

Worker jobs:

- send immediate SMS
- process inbound replies
- run AI extraction
- schedule follow-ups
- generate weekly reports
- retry failed provider calls

Alternative:

- Temporal if workflows become complex.
- Inngest or Trigger.dev if hosted convenience matters more than open-source purity.

### Authentication

Open-source options:

- Auth.js for simple app auth.
- Keycloak if enterprise-style identity is needed.

Recommendation:

- Auth.js for MVP.

### UI

Use:

- React
- Tailwind CSS
- shadcn/ui or Radix UI primitives
- lucide-react icons

Keep the UI utilitarian:

- lead list
- lead detail
- timeline
- escalation queue
- settings
- reports

Do not build a marketing-heavy landing page first.

### AI

Open-source-first options:

- Ollama for local development
- vLLM or llama.cpp for self-hosted inference
- Llama, Qwen, or Mistral-family models depending on quality and hardware

For MVP:

- make AI optional behind an interface
- keep deterministic rules for opt-out, escalation, quiet hours, and side effects
- use AI for extraction, classification, and summaries
- do not let AI directly send arbitrary messages or mutate critical state without validation

Practical note:

- local open-source models can work for extraction and classification, but production quality should be tested against real transcripts before relying on them.

### Telephony And SMS

Fastest MVP:

- Twilio or Telnyx API

More open-source/control-heavy path:

- Asterisk or FreeSWITCH
- SIP trunk provider
- custom webhook bridge

Recommendation:

- start with Twilio or Telnyx for pilot speed
- keep provider code behind an adapter interface
- avoid locking core workflow logic to one vendor

### Observability

Open-source options:

- OpenTelemetry
- Grafana
- Prometheus
- Loki
- Sentry self-hosted if needed

MVP minimum:

- structured logs
- error table or error dashboard
- provider event logs
- failed job visibility

## Deployment Options

### Simple Hosted MVP

Use:

- Next.js app on Render, Railway, Fly.io, or similar
- managed Postgres
- managed Redis
- Twilio or Telnyx

Pros:

- fastest to pilot
- least DevOps

Cons:

- not fully open source infrastructure
- monthly provider costs

### Self-Hosted Open-Source Stack

Use:

- Docker Compose
- Next.js app container
- Postgres container
- Redis container
- worker container
- Nginx or Caddy reverse proxy

Pros:

- high control
- lower vendor lock-in
- portable

Cons:

- more operations work
- security and backups are your responsibility
- telephony still needs a provider

## Do We Need Backend And Frontend?

Yes.

### Backend Responsibilities

The backend owns:

- Twilio/Telnyx webhooks
- contact and lead creation
- deduplication
- opt-out handling
- quiet-hour checks
- workflow state transitions
- SMS sending
- AI extraction and classification
- escalation detection
- booking outcomes
- reporting
- audit logs
- retries and failed-job handling

### Frontend Responsibilities

The frontend owns:

- login
- lead list
- lead detail
- conversation timeline
- status changes
- internal notes
- escalation queue
- account settings
- weekly reports
- operator controls

### Worker Responsibilities

Workers own:

- delayed follow-ups
- provider retries
- AI processing
- weekly report generation
- scheduled reactivation campaigns later

## Recommended MVP Architecture

Use one monorepo:

```text
apps/web
packages/db
packages/core
packages/communications
packages/ai
packages/workflows
packages/config
```

Simpler first version:

```text
src/app
src/server
src/db
src/workflows
src/integrations
src/ai
src/lib
```

Recommendation:

- start simple inside one Next.js app
- split packages only when code size demands it

## Provider Adapter Rule

All external providers should sit behind interfaces:

- `SmsProvider`
- `VoiceProvider`
- `CalendarProvider`
- `AiProvider`
- `EmailProvider`

This makes it possible to swap:

- Twilio to Telnyx
- hosted LLM to local model
- Google Calendar to manual booking or CRM calendar

## Minimal Runtime Components

For the first implementation:

```text
Browser dashboard
  -> Next.js routes and server actions
  -> Postgres
  -> Redis/BullMQ worker
  -> Twilio/Telnyx adapter
  -> optional AI adapter
```

Inbound call flow:

```text
Twilio/Telnyx webhook
  -> API route
  -> normalize event
  -> dedupe contact/lead
  -> create timeline event
  -> enqueue missed-call workflow
  -> worker sends SMS if allowed
```

Inbound SMS flow:

```text
Twilio/Telnyx webhook
  -> API route
  -> attach message to active conversation
  -> detect STOP
  -> enqueue extraction/escalation check
  -> update lead fields or needs_human
```

## Open-Source Build Order

1. Initialize TypeScript app.
2. Add Postgres schema.
3. Add authentication.
4. Build lead dashboard.
5. Add provider adapter interfaces.
6. Add Twilio or Telnyx webhook handlers.
7. Add missed-call lead creation.
8. Add SMS response worker.
9. Add opt-out logic.
10. Add manual booking outcome tracking.
11. Add weekly report.
12. Add AI extraction behind an adapter.
13. Add Google Calendar only if direct scheduling is needed.

## Cost-Control Notes

Open-source software reduces licensing costs, not operating costs.

You still pay for:

- phone numbers
- SMS and call minutes
- hosting
- database storage
- email sending
- AI compute if using hosted or GPU inference
- monitoring if hosted

For pilots, provider costs should be small compared with setup and monthly fees.

## Recommendation

Build open-source-first, not pure open-source.

Use open-source app infrastructure, own the workflow logic, and keep carrier/AI/calendar providers replaceable. The profitable asset is the business logic and workflow evidence, not the specific provider.
