# System Architecture

This document describes a practical initial architecture. It is intentionally conservative and optimized for pilot speed, visibility, and reliability.

## Architecture Goals

- Capture missed opportunities quickly.
- Keep every action auditable.
- Let humans override automation.
- Avoid deep integrations until customer demand proves they are needed.
- Make compliance controls part of the core system.
- Keep the first version easy to operate manually.

## Suggested Initial Stack

Application:

- Next.js with TypeScript.
- Server-side rendered dashboard.
- API routes or backend service for webhooks.

Database:

- Postgres.
- Prisma or Drizzle ORM.

Communications:

- Twilio for phone numbers, SMS, call forwarding, and basic voice workflows.
- Email provider later if estimate follow-up requires email.

Jobs:

- Inngest, Trigger.dev, BullMQ, or managed queue.
- Use scheduled jobs for follow-ups and weekly reports.

AI:

- LLM for classification, extraction, summaries, draft responses, and call-flow support.
- Start with deterministic scripts plus LLM extraction.
- Add real-time voice only after pilots prove callback demand.

Calendar:

- Manual booking outcome tracking first. Google Calendar API is the first scheduling integration once direct booking is required.

Hosting:

- Vercel for web app if using Next.js.
- Managed Postgres such as Supabase, Neon, or Railway.
- Managed queue where possible.

Observability:

- Structured logs.
- Error tracking.
- Event audit log in database.
- Basic admin dashboard for failed jobs and escalations.

## High-Level Components

### Dashboard

Used by business owners, office managers, and internal operators.

Responsibilities:

- view leads
- inspect timelines and transcripts
- resolve escalations
- configure business rules
- review weekly revenue reports

### Lead Intake API

Receives:

- Twilio webhooks
- web form webhooks
- manual lead creation
- CSV imports
- future CRM webhooks

Responsibilities:

- normalize inputs
- deduplicate contacts
- create lead
- trigger workflow
- write audit events

### Workflow Engine

Coordinates:

- immediate SMS
- callback scheduling
- qualification steps
- booking
- follow-up sequences
- escalation
- status transitions

This can start as simple job handlers and evolve into a state machine later.

### AI Orchestration Layer

Responsibilities:

- classify lead intent
- extract structured fields from messages and transcripts
- summarize conversations
- suggest next action
- detect escalation triggers

Important: AI should recommend and fill structured fields. Business-critical side effects should pass through deterministic checks.

### Communications Layer

Responsibilities:

- send SMS
- place calls
- receive replies
- handle opt-outs
- store message delivery status
- respect quiet hours

### Booking Layer

Responsibilities:

- read calendar availability
- offer appointment windows
- create calendar events
- notify business
- prevent double booking

### Reporting Layer

Responsibilities:

- aggregate recovery metrics
- produce weekly reports
- calculate conservative revenue estimates
- separate lead, booking, and won-job metrics

## Initial Data Flow: Missed Call

1. Caller reaches Twilio number or forwarded line.
2. Twilio sends webhook.
3. Lead Intake API creates call event and lead.
4. Workflow Engine checks account status and quiet hours.
5. Communications Layer sends SMS response.
6. Customer replies.
7. AI Orchestration extracts service type, urgency, address, and intent.
8. Workflow Engine checks business rules.
9. Booking Layer creates appointment or creates escalation task.
10. Reporting Layer records recovery event.

## Initial Data Flow: Estimate Follow-Up

1. Estimate is manually entered or imported from CSV.
2. Workflow Engine schedules follow-up sequence.
3. Communications Layer sends first message.
4. Customer replies.
5. AI Orchestration classifies response.
6. Workflow Engine marks accepted, delayed, not interested, or needs human.
7. Reporting Layer tracks revived estimate if booked or accepted.

## Integration Strategy

### Phase 1

Use simple integrations:

- Twilio
- manual booking outcome tracking
- Google Calendar if direct scheduling is needed
- manual CSV import
- manual dashboard entry

### Phase 2

Add one field-service CRM integration based on pilot demand:

- Jobber
- Housecall Pro
- ServiceTitan
- Service Fusion
- FieldEdge

Do not build all integrations at once.

### Phase 3

Add richer bidirectional sync:

- job status
- estimate status
- customer records
- technician availability
- revenue actuals

## State Management

Each important workflow should have:

- current state
- state reason
- owner
- last action timestamp
- next scheduled action
- terminal state when done

Every external action should create an event:

- SMS sent
- SMS received
- call placed
- call received
- booking created
- escalation created
- opt-out received
- AI classification completed
- human override applied

## Security

Minimum controls:

- authenticated dashboard
- role-based access
- encrypted secrets
- webhook signature validation
- least-privilege API keys
- audit logs for sensitive actions
- no raw secrets in logs

## Compliance Controls

Build early:

- SMS STOP handling
- do-not-contact flag
- quiet hours
- configurable call recording disclosure
- consent source field
- communication suppression list
- emergency escalation policy

Get legal review before scale, especially for outbound messaging campaigns.

## Reliability Requirements

For MVP:

- inbound webhooks should be idempotent
- duplicate calls should not create duplicate active leads
- failed SMS sends should be visible
- booking creation should avoid duplicates
- jobs should retry safely
- manual override should be available

## Internal Admin Needs

The concierge phase needs internal operator tools:

- impersonate or view account with permission
- edit lead status
- correct extracted fields
- send manual message from approved templates
- pause automation for a lead
- pause automation for an account
- view failed jobs

## Future Architecture Considerations

Later, consider:

- formal workflow state machine
- event sourcing for high-value accounts
- analytics warehouse
- call quality review queue
- multi-location scheduling rules
- CRM-specific sync workers
- model evaluation pipeline
- template A/B testing
