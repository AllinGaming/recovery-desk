# Implementation Status

Date: 2026-05-27

This document records what has been implemented after the initial documentation phase.

## Implemented

The first runnable MVP slice is implemented as a dependency-free Node.js app.

Files:

- `package.json`
- `src/server.js`
- `src/domain.js`
- `src/db.js`
- `src/providers.js`
- `src/dashboard.js`
- `test/domain.test.js`

## Runtime Shape

The current app includes:

- local HTTP server
- local operator dashboard
- JSON file persistence at `data/dev-db.json`
- simulated SMS provider by default
- Twilio-compatible webhook endpoints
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

## Implemented API

Endpoints:

- `GET /`
- `GET /api/state`
- `GET /api/leads`
- `GET /api/reports/weekly`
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

- missed call creates lead and sends approved SMS
- duplicate missed call does not create duplicate active lead or repeated SMS
- STOP opts contact out and suppresses future SMS
- quiet hours suppress outbound SMS
- inbound reply extracts fields and escalates pricing questions
- manual booking creates booking and recovery event
- paused account suppresses SMS eligibility

Manual local API verification:

- demo missed-call webhook created a lead
- demo SMS reply extracted service, urgency, ZIP, and address
- manual booking created a recovery event
- weekly report showed one booked lead and USD 725 estimated booked value

## Not Implemented Yet

Still needed before production use:

- authentication
- Postgres persistence
- database migrations
- Redis/BullMQ workers
- durable retry handling
- real Twilio/Telnyx account setup
- real webhook signature validation
- legal-reviewed consent and SMS policy
- Google Calendar integration
- AI model provider integration
- deployment
- backups
- monitoring

## Next Build Step

Recommended next engineering step:

1. Add Postgres and ORM schema based on `docs/04-data-model.md`.
2. Move JSON store behind a repository interface.
3. Add auth and account scoping.
4. Add real Twilio webhook signature validation.
5. Add worker queue for outbound SMS and retries.

Recommended business step:

1. Use the dashboard to demo the workflow.
2. Interview 5-10 target businesses.
3. Validate whether missed-call recovery is the first paid wedge.
