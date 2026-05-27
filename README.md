# Revenue Recovery Desk

Revenue Recovery Desk is a planned vertical AI workflow product for home-service businesses. The product finds and recovers revenue leaks from missed calls, slow lead response, unclosed estimates, old customers, and weak review capture.

The first target customer is a U.S. home-service company with 3-20 field technicians in HVAC, plumbing, electrical, roofing, garage-door repair, pest control, or similar high-ticket local services.

## Core Thesis

Home-service businesses already spend money to generate demand, but they lose jobs when they miss calls, respond too slowly, forget estimate follow-ups, or fail to reactivate past customers. A narrow product that recovers measurable booked work can charge more, sell faster, and prove value better than a generic AI agent platform.

The product promise:

> We recover revenue that is already leaking from your phones, forms, estimates, and customer list.

## Current Status

This repository now contains product documentation plus a first runnable local MVP slice.

Implemented:

- dependency-free Node.js backend
- local JSON persistence in `data/dev-db.json`
- login/session auth for the operator dashboard
- account-scoped dashboard/API responses
- account/location settings editor
- simulated SMS provider with Twilio-compatible adapter boundary
- durable local job queue for SMS sends and retries
- missed-call webhook handling
- inbound SMS handling
- Twilio-ready XML responses for voice/SMS webhooks
- optional Twilio request signature validation
- contact matching and duplicate suppression
- STOP/opt-out logic
- quiet-hours eligibility logic
- deterministic field extraction and escalation detection
- manual booking outcome tracking
- weekly recovery report endpoint
- basic operator dashboard
- Postgres schema preparation in `sql/001_initial_schema.sql`
- SQL migration runner using `psql`
- Dockerfile and pilot deployment checklist
- domain tests

Recommended next step: validate the workflow with 5-10 home-service owners while wiring the first real Twilio/Telnyx number and moving persistence from JSON to Postgres.

## Documentation Map

- [Decision Memo](docs/00-decision-memo.md): why this opportunity was selected.
- [Product Brief](docs/01-product-brief.md): target customer, pain, scope, pricing, and MVP.
- [Workflows](docs/02-workflows.md): operational workflows the product must support.
- [System Architecture](docs/03-system-architecture.md): suggested technical architecture and integrations.
- [Data Model](docs/04-data-model.md): core entities, states, and event model.
- [AI Agent Playbooks](docs/05-ai-agent-playbooks.md): agent roles, policies, scripts, and guardrails.
- [Go-To-Market](docs/06-go-to-market.md): positioning, sales motion, pilot offer, and outreach.
- [Build Roadmap](docs/07-build-roadmap.md): phased path from validation to MVP.
- [Metrics And Experiments](docs/08-metrics-and-experiments.md): success metrics, tests, and risk checks.
- [Validation Interview Guide](docs/09-validation-interview-guide.md): questions and audit process for customer discovery.
- [MVP Implementation Spec](docs/10-mvp-implementation-spec.md): first-build user stories and acceptance criteria.
- [Quality And Risk Register](docs/11-quality-and-risk-register.md): quality gates, risk controls, and go/no-go criteria.
- [Open Source Architecture](docs/12-open-source-architecture.md): practical open-source stack, deployment, and provider boundaries.
- [Business Logic Inventory](docs/13-business-logic-inventory.md): implementation logic checklist for workflows, states, policies, and tests.
- [Implementation Status](docs/14-implementation-status.md): current app code, implemented logic, verification, and next build steps.

## MVP Scope

The first build should focus on the smallest workflow that can prove ROI:

1. Capture missed calls and web-form leads.
2. Send immediate SMS response.
3. Call back or route urgent leads.
4. Qualify the customer and job.
5. Track manual booking outcomes first, then book into Google Calendar when the pilot requires direct scheduling.
6. Track booked jobs and estimated recovered revenue.
7. Show a simple owner dashboard.

Do not start by building a broad no-code agent platform, a generic CRM, or a polished marketing site. The first goal is paid validation.

## Local Development

Run tests:

```bash
npm test
```

Start the local dashboard:

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:3000
```

Development login:

```text
Email: admin@example.com
Password: admin123
```

By default, SMS sending is simulated. To wire real SMS later, set `SMS_PROVIDER=twilio` plus `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN`.

For a shared/staging deployment, copy `.env.example`, change `ADMIN_PASSWORD`, set `COOKIE_SECURE=true`, and set `TWILIO_VALIDATE_SIGNATURE=true`.

Check whether a deployment environment is pilot-ready:

```bash
npm run check:pilot
```

This check is expected to fail on a local demo environment until real admin credentials, HTTPS cookie settings, and Twilio credentials are configured.

Run SQL migrations once `DATABASE_URL` points at a Postgres database and `psql` is installed:

```bash
npm run db:migrate
```

## Sources And Market Notes

The market assumptions in these docs were informed by public research and market signals available as of May 27, 2026:

- QuickBooks/Intuit small business AI adoption reporting: https://quickbooks.intuit.com/r/small-business-data/small-business-insights/
- Gartner task-specific AI agent forecast: https://www.gartner.com/en/newsroom/press-releases/2025-08-26-gartner-predicts-40-percent-of-enterprise-apps-will-feature-task-specific-ai-agents-by-2026-up-from-less-than-5-percent-in-2025
- Gartner warning on agentic AI project cancellation risk: https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027
- ServiceTitan contact center AI customer story: https://www.servicetitan.com/blog/webinar-recap-contact-center-pro
