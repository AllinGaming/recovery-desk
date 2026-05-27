# Business Logic Inventory

This document lists the logic that must exist in the application. It answers what has been documented versus what still needs to be implemented.

## Current Status

The product, workflow, data, AI, quality, and MVP logic have been documented.

Executable application logic has not been implemented yet.

When coding starts, this file should become the implementation checklist.

## Logic Ownership

### Backend Logic

The backend owns almost all critical product logic:

- webhook validation
- provider event normalization
- contact matching
- lead creation
- duplicate suppression
- opt-out handling
- quiet-hour checks
- workflow state transitions
- message template selection
- SMS sending
- call event handling
- escalation detection
- booking outcome creation
- revenue attribution
- reporting
- audit events

### Frontend Logic

The frontend should stay thin:

- display leads
- filter and sort lists
- show timelines
- submit manual status updates
- collect settings
- show reports
- pause or resume automation

Do not hide business-critical rules only in the frontend.

### Worker Logic

Workers own delayed and retryable tasks:

- send missed-call SMS
- retry failed messages
- run AI extraction
- run escalation checks
- schedule follow-ups
- generate weekly reports
- sync integrations later

## Core Domain Logic

### Account Status Logic

Rules:

- onboarding accounts do not send customer messages unless explicitly in test mode
- active accounts can run workflows
- paused accounts do not run automation
- canceled accounts do not run automation

Tests:

- paused account suppresses SMS
- active account allows SMS
- canceled account suppresses workflow jobs

### Location Matching Logic

Rules:

- inbound provider number maps to one location
- location defines timezone, quiet hours, service area, escalation contacts, and templates
- missing location should fail closed and alert internal admin

Tests:

- known number maps to location
- unknown number creates provider error event
- location timezone is used for quiet-hour checks

### Contact Matching Logic

Rules:

- phone number is the primary match key for call/SMS MVP
- normalize phone numbers before matching
- contact-level opt-out applies across all active leads for that account
- do-not-contact suppresses outbound automation

Tests:

- same normalized phone maps to same contact
- opt-out persists across duplicate leads
- do-not-contact suppresses SMS

### Lead Creation Logic

Rules:

- missed call creates lead if no active lead exists for same contact within dedupe window
- duplicate call appends event to active lead
- lead source records origin
- initial status should reflect workflow progress

Suggested statuses:

- new
- contacted
- qualifying
- qualified
- booked
- needs_human
- disqualified
- unreachable
- opted_out
- duplicate
- closed

Tests:

- first missed call creates lead
- second missed call in dedupe window does not create new active lead
- call after dedupe window can create new lead

### Conversation Timeline Logic

Rules:

- every inbound call creates timeline event
- every inbound SMS creates timeline event
- every outbound SMS creates timeline event
- every status change creates timeline event
- every internal note creates timeline event
- provider IDs are stored for debugging

Tests:

- outbound SMS creates timeline message
- manual status change creates audit event
- failed provider send creates visible event

## Communication Logic

### SMS Eligibility Logic

Before sending automated SMS, check:

1. account is active
2. location is active
3. contact is not opted out
4. contact is not do-not-contact
5. lead automation is not paused
6. account automation is not paused
7. quiet hours allow message or workflow has explicit exception
8. duplicate suppression window has passed
9. template is approved

Tests:

- opted-out contact receives no SMS
- quiet hours suppress SMS
- unapproved template cannot be sent
- duplicate immediate SMS is suppressed

### Opt-Out Logic

Rules:

- STOP and common equivalents set sms_opt_out true
- opt-out event is stored
- future automated SMS is suppressed
- manual staff messages should warn or block depending on policy

Common terms:

- STOP
- STOPALL
- UNSUBSCRIBE
- CANCEL
- END
- QUIT

Tests:

- STOP marks contact opted out
- lowercase stop works
- opted-out contact suppresses worker SMS

### Quiet-Hour Logic

Rules:

- evaluate using location timezone
- default quiet hours should be conservative
- inbound customer messages can still be recorded
- emergency alerts may notify business staff, not customer

Tests:

- local quiet hour suppresses outbound SMS
- timezone conversion works
- inbound SMS during quiet hours still appears in dashboard

### Template Logic

Rules:

- templates belong to account or location
- customer-facing templates require approval
- AI-generated drafts must stay inside approved policy
- message variables must be validated before sending

Tests:

- missing variable blocks send
- unapproved template blocks automation
- approved template renders correctly

## Workflow Logic

### Missed-Call Workflow

Steps:

1. receive provider call webhook
2. normalize event
3. match location
4. create or match contact
5. create or update lead
6. record call event
7. check SMS eligibility
8. send missed-call SMS
9. update lead to contacted
10. record recovery event if customer responds or books

Tests:

- happy path creates lead and sends SMS
- suppressed path creates lead but sends no SMS
- provider failure is visible

### Inbound SMS Workflow

Steps:

1. receive provider SMS webhook
2. normalize phone numbers
3. match contact and active lead
4. record message
5. check opt-out
6. run extraction if not opted out
7. run escalation check
8. update lead fields or status

Tests:

- inbound SMS attaches to active lead
- STOP branches to opt-out
- no active lead creates lead or task based on policy

### Escalation Logic

Escalate when:

- customer asks for human
- emergency or safety issue appears
- pricing question appears
- unsupported service appears
- out-of-area address appears
- angry complaint appears
- model confidence is low
- scheduling conflict appears

Tests:

- emergency text creates high-priority escalation
- price question creates medium-priority escalation
- human request creates escalation

### Manual Booking Outcome Logic

Rules:

- staff can mark lead booked
- booking record is created
- recovered value uses actual value if provided
- otherwise use account average job value
- recovery event is created
- report counts booking as booked opportunity, not confirmed won revenue

Tests:

- mark booked creates booking
- booking creates recovery event
- estimated value is labeled estimated

### Revenue Attribution Logic

Attribution levels:

- low: product touched lead
- medium: product helped recover or route lead
- high: product directly booked or revived lead

Rules:

- captured is not booked
- booked is not won
- estimated value is not confirmed revenue
- owner can correct attribution

Tests:

- captured lead does not appear as won revenue
- manual correction updates report
- duplicate lead does not double-count value

## AI Logic

### Extraction Logic

Inputs:

- inbound message text
- transcript text
- current lead fields
- account service configuration

Outputs:

- service type
- urgency
- address or ZIP
- preferred time
- name
- missing fields
- confidence

Rules:

- low-confidence output cannot overwrite human-entered data
- extracted fields must be validated before save
- AgentRun must be stored

Tests:

- extracts service type from common message
- low confidence does not overwrite human field
- malformed AI output fails safely

### Classification Logic

Classify:

- service fit
- urgency
- escalation requirement
- opt-out intent
- human request
- pricing request

Rules:

- deterministic opt-out detection wins over AI
- deterministic emergency keywords can trigger escalation before AI
- AI confidence below threshold triggers human review or clarifying question

Tests:

- deterministic STOP wins
- emergency keyword escalates even if AI fails
- low-confidence classification creates needs_human

### Draft Reply Logic

Rules:

- use approved templates first
- AI may fill variables or suggest concise text
- do not send arbitrary AI text without policy validation
- never promise exact arrival, final price, diagnosis, warranty, discount, or financing

Tests:

- price promise is rejected
- exact arrival promise is rejected
- human handoff request routes instead of drafting long reply

## Reporting Logic

### Weekly Report Logic

Report:

- missed calls captured
- leads contacted
- responsive leads
- qualified leads
- booked leads
- open escalations
- opt-outs
- estimated booked opportunity value
- confirmed won revenue if known

Rules:

- values must be explainable from events
- report should include notable evidence
- internal operator can review before sending during pilots

Tests:

- booked lead appears in booked count
- opted-out lead appears in opt-out count
- estimated and confirmed revenue are separate

## Compliance Logic

Required early:

- opt-out handling
- quiet hours
- do-not-contact
- consent source field
- call recording disclosure configuration
- emergency escalation
- audit logs

Not enough to document:

- these need automated tests before pilot launch

## Logic Not Yet Needed

Do not implement first:

- payment processing
- technician dispatch optimization
- inventory
- full CRM replacement
- complex workflow builder
- multi-location enterprise permissions
- success-fee billing automation
- autonomous negotiation

## Minimum Logic For First Pilot

Must be implemented:

- account/location setup
- contact matching
- lead creation
- duplicate suppression
- timeline events
- SMS eligibility
- missed-call SMS
- inbound SMS handling
- opt-out handling
- manual lead status changes
- manual booked outcome
- recovery event creation
- basic weekly report
- pause automation

Can be manual or deferred:

- Google Calendar booking
- AI callback
- estimate follow-up
- customer reactivation
- review capture
- CRM sync

## Completion Standard

The logic is complete enough for first pilot when:

- every outbound customer message passes eligibility checks
- every customer/provider event is logged
- staff can see and override every active lead
- STOP suppresses future automated SMS
- duplicate calls do not spam customers
- recovered value is conservative and explainable
- emergency language routes to human escalation
