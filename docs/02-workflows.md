# Workflows

This document describes the operational workflows Revenue Recovery Desk must support. Workflows should be implemented with clear state transitions, event logs, and human fallback.

## Workflow 1: Business Onboarding

Goal: configure a business so leads can be captured, qualified, booked, and escalated safely.

### Inputs

- business name
- business phone number
- service categories
- service area
- business hours
- after-hours policy
- emergency policy
- calendar availability
- escalation contacts
- approved scripts
- average job value
- CRM or calendar source of truth

### Steps

1. Create account and primary location.
2. Configure services offered.
3. Configure unsupported services.
4. Configure service area by ZIP codes, cities, or radius.
5. Configure business hours and booking windows.
6. Configure escalation contacts.
7. Configure SMS opt-out language.
8. Connect Google Calendar or create manual booking workflow.
9. Provision Twilio phone number.
10. Test call forwarding.
11. Run test missed-call flow.
12. Owner approves customer-facing scripts.
13. Activate account.

### Acceptance Criteria

- A missed call creates a lead.
- The customer receives the approved SMS.
- The owner sees the lead in the dashboard.
- A test appointment can be created or routed.
- Opt-out handling works.
- Escalation contact receives alerts.

## Workflow 2: Missed Call Recovery

Goal: recover jobs from calls the business did not answer.

### Trigger

A call is missed, abandoned, unanswered, or sent to forwarding number outside staffed coverage.

### Lead Creation

Create or update a lead with:

- phone number
- caller ID if available
- source: missed_call
- timestamp
- business location
- call recording or voicemail link if available
- initial status: new

### Immediate SMS

Send within 60 seconds where permitted:

> Thanks for calling {{business_name}}. Sorry we missed you. What can we help with today?

If after hours:

> Thanks for calling {{business_name}}. We are currently closed, but we can still help get you scheduled. What service do you need?

### Qualification

Ask for:

- service needed
- urgency
- address or ZIP code
- preferred time
- customer name

### Booking Or Routing

If qualified and availability exists:

1. Offer available appointment windows.
2. Confirm selection.
3. Create calendar event.
4. Send confirmation to customer.
5. Notify business.
6. Mark lead as booked.

If qualified but cannot book:

1. Create task for business.
2. Send customer expectation message.
3. Mark lead as needs_human.

If not qualified:

1. Explain limitation briefly.
2. Mark lead as disqualified.
3. Record reason.

### Escalation Conditions

Escalate immediately if:

- customer asks for a human
- safety or emergency terms are detected
- customer is angry
- service type is unclear after two attempts
- the issue is outside configured policy
- customer asks for exact price or warranty decision
- customer mentions active damage that needs urgent triage

### End States

- booked
- needs_human
- disqualified
- unreachable
- opted_out
- duplicate

## Workflow 3: Web Form Speed-To-Lead

Goal: respond to web form leads before competitors do.

### Trigger

A website form, landing page form, or imported CRM event creates a lead.

### Steps

1. Create lead with source: web_form.
2. Validate phone and email.
3. Send SMS within 60 seconds if consent exists.
4. Optionally place AI callback or alert office staff.
5. Qualify service need and urgency.
6. Book or route.
7. Update lead timeline.

### Notes

Web forms need consent language. For pilots, use forms where the business already has permission to contact the lead.

## Workflow 4: AI Callback

Goal: call back high-intent leads quickly when SMS alone is insufficient.

### Trigger

- missed call with no SMS response after 2-5 minutes
- urgent keywords in SMS
- business-configured "call every missed lead" setting
- web form with phone number and consent

### Call Behavior

The agent should:

- identify the business
- state why it is calling
- ask if now is a good time
- collect service need and address
- avoid pretending to be a human
- avoid final pricing
- book or route

### Example Opening

> Hi, this is the scheduling assistant for {{business_name}}. We are calling back because we missed your call. Can I help get your service request started?

### Call Outcomes

- qualified_booked
- qualified_needs_human
- unqualified
- no_answer
- voicemail_left
- opted_out
- failed

### Retry Policy

Initial conservative policy:

- one callback within 5 minutes
- one SMS fallback
- no repeated calling without explicit business approval
- never call during configured quiet hours

## Workflow 5: Estimate Follow-Up

Goal: recover revenue from quotes that were sent but not accepted.

### Trigger

An estimate is imported or manually entered with status open.

### Required Data

- customer name
- phone/email
- estimate date
- estimate amount
- service type
- owner-assigned salesperson or estimator
- follow-up allowed flag

### Follow-Up Sequence

Example sequence:

- Day 1: check if customer has questions.
- Day 3: offer help scheduling or clarifying scope.
- Day 7: ask if they want to move forward or pause reminders.
- Day 14: final light follow-up unless configured otherwise.

### Message Style

Keep messages brief and helpful. Do not pressure the customer.

Example:

> Hi {{first_name}}, this is {{business_name}} following up on the {{service_type}} estimate. Any questions I can help route to the team?

### Escalation

Escalate if:

- customer asks for discount
- customer disputes scope
- customer mentions competitor pricing
- customer asks technical questions
- customer says they are ready to book

### End States

- accepted
- needs_human
- not_interested
- delayed
- unreachable
- opted_out

## Workflow 6: Customer Reactivation

Goal: bring back past customers for repeat work or maintenance.

### Trigger

Past customer is due for maintenance or has been inactive for a configured period.

### Inputs

- last service date
- service type
- customer contact details
- seasonality
- opt-in/communication status
- business-approved offer or reminder

### Example Use Cases

- HVAC tune-up before summer or winter.
- Water heater maintenance reminder.
- Pest control renewal.
- Roof inspection after storm season.
- Garage door maintenance.

### Steps

1. Identify eligible customers.
2. Exclude opt-outs and recent contacts.
3. Send approved reminder.
4. If customer responds, qualify and book.
5. Mark result.

### Guardrails

- Use conservative frequency.
- Avoid messaging customers without proper consent.
- Give simple opt-out instructions.

## Workflow 7: Review Capture

Goal: improve review volume after completed jobs.

### Trigger

Job marked completed or manually imported as completed.

### Steps

1. Wait configured delay, often 1-24 hours.
2. Send customer satisfaction check.
3. If positive, send review link.
4. If negative or uncertain, create internal task.
5. Track review request sent.

### Guardrails

Do not manipulate reviews or ask only happy customers to leave public feedback if platform rules prohibit gating. Confirm platform policy before scaling this workflow.

## Workflow 8: Human Escalation

Goal: prevent automation from blocking important customer interactions.

### Escalation Channels

- SMS to owner or office manager
- dashboard task
- email
- phone transfer
- Slack or Teams later

### Escalation Payload

Include:

- customer name
- phone
- service need
- urgency
- transcript summary
- recommended next action
- direct link to lead

### Escalation Priority

High:

- emergency or safety issue
- angry customer
- same-day urgent service
- human requested

Medium:

- pricing question
- out-of-area lead
- unclear service
- scheduling conflict

Low:

- duplicate
- incomplete info
- dormant lead follow-up

## Workflow 9: Weekly Revenue Report

Goal: prove value to the buyer.

### Report Contents

- missed calls captured
- web leads responded to
- leads qualified
- appointments booked
- estimates revived
- customers reactivated
- estimated revenue recovered
- open escalations
- opt-outs
- notable transcripts

### Revenue Attribution

Use clear buckets:

- captured lead: contact established
- booked opportunity: appointment scheduled
- won job: customer confirmed completed job or CRM says job won
- estimated recovered revenue: owner-configured average job value or imported estimate amount

Do not blend these into one inflated number.

## Workflow 10: Opt-Out And Consent

Goal: respect customer preferences and reduce legal risk.

### SMS Opt-Out

If customer sends STOP or equivalent:

1. Mark contact as opted_out.
2. Stop SMS automation.
3. Send required confirmation if provider supports it.
4. Preserve opt-out status across imports.

### Do Not Contact

Businesses should be able to mark contacts as do_not_contact.

### Quiet Hours

Default:

- no outbound calls or SMS outside configured local hours
- emergency routing may still alert business staff, not customer

### Consent Notes

For early pilots, prefer workflows where the customer initiated contact by calling or submitting a form. Get legal review before sending promotional reactivation campaigns at scale.
