# Pilot Deployment Checklist

This checklist prepares a real missed-call recovery pilot.

## Required Accounts

- Hosting provider account.
- Twilio or Telnyx account.
- Public domain or HTTPS deployment URL.
- Postgres database if moving beyond local JSON.

## Required Environment Variables

Set:

- `HOST=0.0.0.0`
- `PORT=3000`
- `PUBLIC_BASE_URL=https://your-domain.example`
- `COOKIE_SECURE=true`
- `ADMIN_EMAIL=...`
- `ADMIN_PASSWORD=...`
- `SMS_PROVIDER=twilio`
- `TWILIO_ACCOUNT_SID=...`
- `TWILIO_AUTH_TOKEN=...`
- `TWILIO_VALIDATE_SIGNATURE=true`

For current local JSON persistence:

- `DATA_FILE=/app/data/dev-db.json`

For Postgres once repository code is added:

- `DATABASE_URL=postgres://...`

## Twilio Webhook URLs

Configure the Twilio phone number:

- Voice webhook: `https://your-domain.example/api/twilio/call`
- Messaging webhook: `https://your-domain.example/api/twilio/sms`

Use HTTP `POST`.

## Pilot Launch Steps

1. Deploy the app behind HTTPS.
2. Set production environment variables.
3. Run `npm run check:pilot` in the deployed environment or with the same environment variables.
4. Sign in and reset demo data only if this is not a live account.
5. Replace demo business phone, service area, templates, and average job value in the data store.
6. Configure Twilio number webhooks.
7. Place a test call to the Twilio number.
8. Confirm the lead appears in the dashboard.
9. Reply by SMS and confirm the timeline updates.
10. Confirm `/api/jobs` shows completed SMS jobs, or run `/api/jobs/run` from the dashboard session if needed.
11. Send `STOP` and confirm opt-out suppression.
12. Mark a test lead booked and confirm the weekly report updates.

## Do Not Launch If

- `ADMIN_PASSWORD` is still `admin123`.
- `TWILIO_VALIDATE_SIGNATURE` is false on a public deployment.
- `COOKIE_SECURE` is false on HTTPS.
- No operator is watching escalations.
- Customer scripts have not been approved by the business.
- The business has not approved call forwarding or SMS response behavior.

## First Pilot Scope

Keep the first pilot to:

- missed-call capture
- immediate SMS response
- inbound SMS tracking
- manual booking outcomes
- weekly recovered-value report

Do not add AI callback, reactivation campaigns, estimate follow-up, or CRM writes until the missed-call workflow is stable.
