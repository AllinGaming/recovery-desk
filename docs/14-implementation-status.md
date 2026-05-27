# Implementation Status

Date: 2026-05-27

This document records what has been implemented after the initial documentation phase.

## Implemented

The first runnable MVP slice is implemented as a dependency-free Node.js app.

Files:

- `package.json`
- `src/server.js`
- `src/auth.js`
- `src/twilio.js`
- `src/domain.js`
- `src/db.js`
- `src/providers.js`
- `src/jobs.js`
- `src/dashboard.js`
- `test/domain.test.js`
- `test/auth.test.js`
- `test/twilio.test.js`
- `test/jobs.test.js`
- `sql/001_initial_schema.sql`
- `.env.example`
- `Dockerfile`
- `deploy/pilot-checklist.md`
- `scripts/check-pilot-env.js`
- `scripts/run-migrations.js`

## Runtime Shape

The current app includes:

- local HTTP server
- local operator dashboard
- JSON file persistence at `data/dev-db.json`
- email/password login
- session cookies
- account-scoped dashboard/API data
- account/location settings API and dashboard form
- simulated SMS provider by default
- Twilio-compatible webhook endpoints
- Twilio-ready XML webhook responses
- optional Twilio signature validation
- durable local job queue for outbound SMS
- provider adapter boundary for future real SMS

## Implemented Logic

Implemented:

- demo account and location seed
- inbound missed-call handling
- inbound SMS handling
- phone normalization
- contact matching
- active lead duplicate suppression
- conversation timeline records
- provider event records
- audit events
- SMS eligibility checks
- quiet-hour checks
- STOP/opt-out handling
- deterministic service/urgency/address extraction
- deterministic escalation detection
- manual lead status updates
- manual booking outcomes
- recovery events
- weekly recovery report
- auth/session creation
- account-scoped dashboard view
- Twilio signature validation helper
- local queued SMS jobs with retry status
- account/location settings updates

## Prepared But Not Runtime-Integrated

Prepared:

- Postgres schema in `sql/001_initial_schema.sql`
- migration runner via `npm run db:migrate`
- Dockerfile
- environment template in `.env.example`
- pilot environment checker via `npm run check:pilot`
- pilot deployment checklist in `deploy/pilot-checklist.md`

Not yet runtime-integrated:

- Postgres repository implementation
- Redis/BullMQ worker queue
- production deployment target

## Implemented API

Endpoints:

- `GET /`
- `GET /api/state`
- `GET /api/leads`
- `GET /api/reports/weekly`
- `GET /api/settings`
- `PATCH /api/settings`
- `GET /api/jobs`
- `POST /api/jobs/run`
- `POST /api/twilio/call`
- `POST /api/twilio/sms`
- `POST /api/demo/reset`
- `POST /api/demo/missed-call`
- `POST /api/demo/sms`
- `POST /api/leads/:id/status`
- `POST /api/leads/:id/bookings`
- `POST /api/leads/:id/notes`

## Verification

Automated tests:

- password hashing and session login
- missed call creates lead and sends approved SMS
- duplicate missed call does not create duplicate active lead or repeated SMS
- STOP opts contact out and suppresses future SMS
- quiet hours suppress outbound SMS
- inbound reply extracts fields and escalates pricing questions
- manual booking creates booking and recovery event
- paused account suppresses SMS eligibility
- account-scoped dashboard view
- Twilio signature validation
- queued SMS job processing updates message delivery status
- pilot environment checker fails locally until production variables are set

Manual local API verification:

- unauthenticated API requests return 401
- login creates a dashboard session cookie
- authenticated API requests return scoped account state
- demo missed-call webhook created a lead
- demo SMS reply extracted service, urgency, ZIP, and address
- manual booking created a recovery event
- weekly report showed one booked lead and USD 725 estimated booked value

## Not Implemented Yet

Still needed before production use:

- runtime Postgres persistence
- Redis/BullMQ workers
- real Twilio/Telnyx account setup
- production Twilio/Telnyx webhook configuration
- legal-reviewed consent and SMS policy
- Google Calendar integration
- AI model provider integration
- deployment
- backups
- monitoring

## Next Build Step

Recommended next engineering step:

1. Add runtime Postgres repository using `sql/001_initial_schema.sql`.
2. Replace local JSON jobs with Redis/BullMQ or Postgres-backed workers.
3. Wire a real Twilio/Telnyx number in staging.
4. Configure a hosted deployment URL and run `npm run check:pilot`.

Recommended business step:

1. Use the dashboard to demo the workflow.
2. Interview 5-10 target businesses.
3. Validate whether missed-call recovery is the first paid wedge.
