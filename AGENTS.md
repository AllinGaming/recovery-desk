# Agent Handoff

This file is for future AI agents and developers working in this workspace.

## Project Identity

Project name: Revenue Recovery Desk.

Product category: vertical AI workflow automation for home-service businesses.

Primary buyer: owner, general manager, or operations manager of a U.S. home-service company with 3-20 techs/trucks.

Primary outcome: recover measurable booked revenue from missed calls, slow responses, unclosed estimates, old customers, and review gaps.

## Strategic Constraint

Do not reposition this as a generic AI agent platform. The differentiation is measurable revenue recovery for one vertical market. The product should feel like a business outcome system, not a chatbot wrapper.

Preferred positioning:

> Stop losing booked jobs from missed calls, slow follow-up, and forgotten estimates.

Avoid positioning:

- "AI agent platform"
- "AI receptionist for everyone"
- "All-in-one CRM"
- "No-code automation builder"

## Current Repo State

As of May 27, 2026, this repo contains documentation and a first runnable local MVP slice.

Implemented code:

- `src/server.js`: dependency-free HTTP server, dashboard, and API routing.
- `src/auth.js`: local email/password login and session cookies.
- `src/twilio.js`: Twilio webhook signature validation helpers.
- `src/jobs.js`: local durable job queue for outbound SMS and retries.
- `src/domain.js`: core missed-call, SMS, opt-out, extraction, escalation, booking, and reporting logic.
- `src/db.js`: local JSON store for development.
- `src/providers.js`: simulated SMS provider and Twilio adapter boundary.
- `src/dashboard.js`: basic operator dashboard.
- `test/domain.test.js`: domain tests.
- `test/auth.test.js`: auth tests.
- `test/twilio.test.js`: Twilio signature tests.
- `test/jobs.test.js`: local queued job tests.
- `sql/001_initial_schema.sql`: prepared Postgres schema.
- `scripts/check-pilot-env.js`: production/pilot environment readiness checker.
- `scripts/run-migrations.js`: SQL migration runner using `psql`.
- `deploy/pilot-checklist.md`: staging/pilot checklist.

Not implemented yet:

- Runtime Postgres repository.
- Redis/BullMQ workers for production scale. Local JSON-backed jobs are implemented.
- Production Twilio/Telnyx setup.
- Google Calendar integration.
- AI model provider integration.
- Deployment.

## Documentation Order

Read these docs in order before making architecture or product decisions:

1. [docs/00-decision-memo.md](docs/00-decision-memo.md)
2. [docs/01-product-brief.md](docs/01-product-brief.md)
3. [docs/02-workflows.md](docs/02-workflows.md)
4. [docs/05-ai-agent-playbooks.md](docs/05-ai-agent-playbooks.md)
5. [docs/07-build-roadmap.md](docs/07-build-roadmap.md)

Use [docs/03-system-architecture.md](docs/03-system-architecture.md) and [docs/04-data-model.md](docs/04-data-model.md) when implementation starts.

Use [docs/09-validation-interview-guide.md](docs/09-validation-interview-guide.md) before changing strategy, and [docs/10-mvp-implementation-spec.md](docs/10-mvp-implementation-spec.md) when writing the first application code.

Use [docs/11-quality-and-risk-register.md](docs/11-quality-and-risk-register.md) before launching a pilot, adding voice automation, or changing communication policies.

Use [docs/12-open-source-architecture.md](docs/12-open-source-architecture.md) when deciding stack, hosting, or vendor boundaries. Use [docs/13-business-logic-inventory.md](docs/13-business-logic-inventory.md) as the checklist for implementation logic.

## MVP Definition

The MVP is not the complete vision. It is a focused revenue recovery workflow:

- Ingest missed calls and web-form leads.
- Respond by SMS immediately.
- Call back or route high-intent leads.
- Qualify service need, urgency, address, contact details, and scheduling preference.
- Track manual booking outcomes first, then book into Google Calendar or create a human task when scheduling automation is enabled.
- Track recovery events and estimated recovered revenue.
- Present a simple owner dashboard.

## Build Principles

- Build for a concierge pilot first. Automate only what repeats.
- Keep integrations shallow at first. Google Calendar, Twilio, and CSV/manual import are acceptable for the first paid pilots.
- Every workflow should create an auditable event trail.
- Every AI action needs a fallback state and owner visibility.
- Revenue attribution must be conservative. Never inflate recovered revenue to look good.
- Prefer narrow, boring reliability over broad autonomy.
- Treat voice, SMS, and email as regulated channels. Respect consent, quiet hours, opt-outs, call recording rules, and emergency escalation.
- Automation must be honest. The product must not impersonate a human employee.

## Product Non-Goals

Do not build these first:

- Full CRM replacement.
- Technician dispatch optimization.
- Inventory management.
- Payments and financing.
- Multi-vertical marketplace.
- Complex visual workflow builder.
- A completely autonomous agent that can negotiate prices or make policy exceptions.

## First Technical Stack Recommendation

Use this only as a starting point, not as a permanent mandate:

- Web app: Next.js with TypeScript.
- Database: Postgres.
- ORM: Prisma or Drizzle.
- Auth: Clerk, Auth.js, or Supabase Auth.
- SMS/phone: Twilio.
- Voice agent layer: start with scripted Twilio flows plus LLM extraction. Add real-time voice later if calls require it.
- Jobs/queues: Inngest, Trigger.dev, BullMQ, or a simple hosted queue.
- Dashboard UI: simple server-rendered admin app.
- Calendar: manual booking outcome tracking first; Google Calendar API when scheduling automation is enabled.

## Compliance And Safety Notes

This product touches communications and customer data. Build with care:

- Honor STOP/opt-out for SMS.
- Avoid repeated outbound messages without consent.
- Respect TCPA, CAN-SPAM, state call-recording laws, and local regulations. Get legal review before scale.
- If recording calls, disclose recording where required.
- Detect emergencies and route to human or tell the caller to contact emergency services.
- Do not provide legal, medical, financial, or safety-critical advice through the agent.
- Do not promise exact arrival times unless the integrated calendar/dispatcher confirms them.
- Do not quote final prices unless the business has configured allowed price ranges and disclaimers.

## Open Questions

These should be answered through owner interviews and pilots:

- Which first vertical has the clearest willingness to pay: HVAC, plumbing, garage doors, roofing, or pest control?
- Which CRM/field-service system is most common among the first 10 pilot customers?
- Do buyers care more about missed calls, estimate follow-up, or old customer reactivation?
- Can we prove booked revenue with calendar events alone, or do we need job-status integration?
- What is the highest-friction part of onboarding: phone forwarding, calendar access, scripting, or trust?

## Next Suggested Action

Before implementation, create a `validation/` or `research/` folder with interview notes from at least 10 target businesses. The build should reflect their actual call handling, booking rules, and revenue leakage.
