# MVP Implementation Spec

This document translates the product docs into first-build user stories and acceptance criteria.

## MVP Goal

Build a working missed-call recovery system for one home-service business account.

The MVP should prove:

- missed calls can be captured
- customers can receive immediate SMS
- replies can be tracked
- staff can see and manage leads
- opt-outs are honored
- bookings or manual outcomes can be recorded
- recovered value can be reported

## Technical Assumptions

Suggested stack:

- Next.js with TypeScript
- Postgres
- Prisma or Drizzle
- Twilio for phone and SMS
- manual booking outcome tracking first
- Google Calendar later in MVP if direct scheduling is required
- simple hosted deployment

These assumptions can change if implementation context suggests a better fit.

## User Story 1: Account And Location Setup

As an internal operator, I can create a business account and location so missed-call workflows use the correct business rules.

Acceptance criteria:

- create account with name, timezone, and status
- create location with phone, business hours, service area, and escalation contact
- configure services offered
- configure average job value
- pause or activate account

## User Story 2: Twilio Number Configuration

As an internal operator, I can connect a Twilio number to a location so calls and SMS are routed to the right business.

Acceptance criteria:

- store Twilio phone number for location
- receive inbound call webhook
- receive inbound SMS webhook
- validate webhook signature if supported in environment
- log raw provider payload for debugging

## User Story 3: Missed Call Creates Lead

As the system, I create a lead when a missed or forwarded call is received.

Acceptance criteria:

- inbound call creates contact if phone is new
- inbound call creates lead with source missed_call or inbound_call
- duplicate recent call from same number updates existing active lead
- call event appears in lead timeline
- lead status starts as new or contacted depending on response action

## User Story 4: Immediate SMS Response

As the system, I send an approved SMS after an eligible missed call.

Acceptance criteria:

- SMS is sent within workflow execution after lead creation
- message uses account/location template
- SMS is not sent if contact opted out
- SMS is not sent outside quiet hours unless configured
- outbound message is stored in timeline
- send failure is visible in dashboard or admin logs

## User Story 5: Inbound SMS Updates Conversation

As office staff, I can see customer replies in the lead timeline.

Acceptance criteria:

- inbound SMS maps to contact and active lead
- message appears in timeline
- lead status updates from contacted to qualifying when appropriate
- staff can manually update lead fields from dashboard

## User Story 6: Opt-Out Handling

As a customer, I can opt out of SMS.

Acceptance criteria:

- STOP and common opt-out terms mark contact sms_opt_out true
- future automated SMS is suppressed
- opt-out event appears in timeline
- staff can see opt-out status
- opt-out survives duplicate lead creation

## User Story 7: Lead Dashboard

As office staff, I can view and manage recovered leads.

Acceptance criteria:

- list leads by newest first
- filter by status
- show source, phone, service type, urgency, status, and last activity
- lead detail shows timeline
- staff can set status to booked, needs_human, disqualified, unreachable, or closed
- staff can add internal note

## User Story 8: AI Field Extraction

As the system, I can extract useful structured fields from customer replies.

Acceptance criteria:

- run extraction on inbound customer text
- extract service type, urgency, address or ZIP, preferred time, and name when present
- write extracted fields to lead only after validation
- store AgentRun with input reference, output, confidence, and status
- low-confidence extraction does not overwrite high-confidence human-entered data

## User Story 9: Escalation Detection

As the system, I can identify when a lead needs human attention.

Acceptance criteria:

- detect human request
- detect pricing question
- detect emergency or safety language
- detect unsupported service or out-of-area lead where configured
- mark lead needs_human
- create escalation event with reason and priority
- notify escalation contact by SMS or dashboard task

## User Story 10: Manual Booking Outcome

As office staff, I can mark that a recovered lead became booked.

Acceptance criteria:

- staff can enter booked date/time manually
- booking record is created
- lead status becomes booked
- recovery event is created
- estimated value uses account average job value unless overridden

## User Story 11: Google Calendar Booking

As office staff or the system, I can create a calendar booking for a qualified lead.

Acceptance criteria:

- connect Google Calendar for account or location
- read available slots from configured calendar
- create calendar event with customer and service details
- store provider event ID
- handle booking failure visibly
- avoid duplicate booking for same lead

This is an MVP-1 story. It can be implemented after manual booking outcome tracking unless the first paid pilot explicitly requires automatic scheduling.

## User Story 12: Weekly Recovery Report

As the business owner, I can see what the product recovered.

Acceptance criteria:

- report shows missed calls captured
- report shows leads contacted
- report shows booked leads
- report shows estimated recovered value
- report lists notable recovered opportunities
- report distinguishes estimated value from confirmed won revenue

## User Story 13: Internal Admin Controls

As an internal operator, I can safely operate pilots.

Acceptance criteria:

- pause automation for account
- pause automation for lead
- view failed webhook or message events
- edit lead status
- add internal notes
- inspect raw provider IDs

## MVP Screens

Minimum screens:

- login
- account/location settings
- lead list
- lead detail with timeline
- dashboard metrics
- escalation queue
- weekly report view

## MVP API/Webhook Endpoints

Likely endpoints:

- `POST /api/twilio/call`
- `POST /api/twilio/sms`
- `POST /api/webhooks/forms`
- `GET /api/leads`
- `GET /api/leads/:id`
- `PATCH /api/leads/:id`
- `POST /api/leads/:id/notes`
- `POST /api/leads/:id/bookings`
- `POST /api/reports/weekly`

Exact routing should follow the framework chosen.

## Initial Test Cases

Automated tests should cover:

- missed call creates lead
- duplicate missed call does not create duplicate active lead
- eligible lead sends SMS
- opted-out contact does not receive SMS
- inbound SMS attaches to active lead
- STOP marks opt-out
- manual booked status creates recovery event
- emergency keyword creates escalation
- low-confidence extraction does not overwrite human field

Manual tests should cover:

- Twilio call webhook in staging
- Twilio SMS reply in staging
- dashboard lead management
- weekly report review

## Build Completion Definition

The MVP is complete when:

- a real test business can forward missed calls
- missed calls create visible leads
- eligible customers receive SMS
- replies appear in dashboard
- opt-outs are honored
- staff can manage outcomes
- recovered value can be reported weekly
- calendar booking is implemented only if automatic scheduling was sold as part of the pilot

At that point, start a pilot instead of continuing to add features.
