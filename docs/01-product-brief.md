# Product Brief

## One-Line Description

Revenue Recovery Desk is an AI-assisted revenue operations system that helps home-service businesses recover jobs from missed calls, slow lead response, unclosed estimates, and dormant customers.

## Product Promise

Stop losing booked jobs from missed calls, slow follow-up, and forgotten estimates.

## Ideal Customer Profile

Primary customer:

- U.S. home-service business.
- 3-20 technicians or trucks.
- Owner, general manager, office manager, or operations lead can make buying decisions.
- Job value is high enough that one or two recovered jobs can justify the product.
- Lead flow comes from phone calls, web forms, Google Business Profile, referrals, and paid ads.
- Business uses a calendar, CRM, dispatch tool, or spreadsheet to track jobs.

Best initial categories:

- HVAC
- plumbing
- electrical
- garage-door repair
- roofing
- pest control

Poor initial fits:

- one-person operators with very low lead volume
- franchises with rigid centralized systems
- businesses with complex regulated intake needs
- businesses where jobs are low-ticket and low-margin

## Core Problem

Home-service businesses lose revenue after demand is created:

- A call is missed while staff are busy.
- A web form waits hours before response.
- A quote is sent but never followed up.
- A past customer is due for maintenance but never contacted.
- A happy customer is never asked for a review.

The business often cannot see the total loss because data is spread across phone systems, inboxes, calendars, CRMs, and staff memory.

## Customer Jobs To Be Done

When a customer calls or submits a lead, the business wants to:

- respond quickly
- determine if the job is relevant and serviceable
- collect enough information to schedule or route
- avoid wasting staff time on bad-fit leads
- book the appointment
- keep the customer informed
- record the interaction
- see whether the lead became revenue

When an estimate is open, the business wants to:

- follow up without feeling pushy
- answer basic questions
- bring the customer back to a decision
- know which estimates still need human attention

When customers become inactive, the business wants to:

- bring them back for maintenance or repeat work
- prioritize high-value customers
- avoid annoying people who do not want to be contacted

## Differentiation

Revenue Recovery Desk is not positioned as a phone bot. It is positioned as a revenue recovery workflow:

- It monitors multiple leak points.
- It acts quickly.
- It tracks outcomes.
- It gives owners evidence of recovered value.
- It includes human fallback and review.

## MVP Scope

The MVP should include:

- business account setup
- location and service-area configuration
- call forwarding number or missed-call event ingestion
- SMS response to missed calls
- optional AI callback or owner-routed callback
- lead qualification
- manual booking outcome tracking
- Google Calendar booking when direct scheduling is part of the pilot
- lead status dashboard
- transcript and message timeline
- recovered revenue estimate
- opt-out handling for SMS

The first pilot can run without direct calendar booking if office staff manually confirm appointments. The product still needs to track whether recovered leads became booked work.

MVP should not include:

- full CRM replacement
- advanced dispatch optimization
- payments
- technician mobile app
- complex no-code workflow builder
- multi-language support unless a pilot requires it
- deep CRM integration before first pilots

## MVP User Roles

### Business Owner

Wants to know:

- how many leads were missed
- how many were recovered
- which ones became booked appointments
- whether the product paid for itself

### Office Manager

Wants to:

- see new leads
- review call transcripts
- resolve escalations
- adjust scheduling rules
- avoid duplicate work

### Customer

Wants:

- quick response
- clear scheduling
- no confusing bot behavior
- ability to reach a human when needed

### Internal Operator

In the concierge phase, an internal operator may:

- review uncertain conversations
- correct lead details
- update statuses
- contact business staff
- help with onboarding

## Feature Set

### Lead Capture

Capture leads from:

- missed calls
- direct inbound call to forwarding number
- web forms
- manual import
- CRM export

### Immediate Response

When a lead is created:

- send SMS within 60 seconds where legally appropriate
- identify the business
- ask for the service need and urgency
- offer appointment times or human follow-up

### Qualification

Collect:

- name
- phone
- email if available
- service address
- service type
- urgency
- preferred date/time
- customer notes
- source

Optional:

- property type
- existing customer status
- budget or quote context
- photos

### Scheduling

Scheduling should:

- use business availability rules
- avoid double booking
- confirm appointment windows
- create calendar event
- notify customer and business

### Escalation

Escalate when:

- customer is angry
- customer asks for exact pricing
- job type is unsupported
- service address is outside service area
- emergency or safety issue is detected
- scheduling is ambiguous
- customer asks for a human

### Dashboard

Show:

- leads captured
- recovered opportunities
- booked appointments
- estimated revenue recovered
- open escalations
- recent conversations
- follow-up queue
- opt-out count

### Reporting

Weekly report:

- missed leads captured
- jobs booked
- estimates revived
- customers reactivated
- estimated recovered revenue
- unresolved opportunities

## Pricing Hypothesis

Pilot pricing:

- USD 500 setup.
- USD 499 monthly.
- optional waived monthly fee if no recovered bookings.

Standard pricing:

- Starter: USD 499/month for low-volume businesses.
- Growth: USD 799/month for more lead sources and follow-up workflows.
- Pro: USD 1,299/month with AI callback, estimate follow-up, and CRM integration.

Potential success fee:

- USD 25-75 per qualified booked job.

Avoid success-only pricing early because attribution is imperfect and cash flow matters.

## Packaging Hypothesis

Start with a done-for-you package:

> We connect your missed calls and forms, respond to leads within 60 seconds, book qualified jobs, and show recovered revenue every week.

Later SaaS package:

> Connect your phones, calendar, CRM, and estimates. Revenue Recovery Desk monitors leaks and automatically recovers jobs.

## Onboarding Requirements

At minimum, collect:

- business name
- locations
- services offered
- service area
- business hours
- after-hours rules
- emergency policy
- booking windows
- calendar access
- phone forwarding setup
- approved SMS script
- approved call script
- escalation contact
- average job value estimate
- CRM or calendar source of truth

## Product Tone

Customer-facing communications should be:

- clear
- brief
- helpful
- professional
- honest about automation and never falsely human
- quick to offer human help

Avoid:

- hype
- fake human behavior
- overconfidence
- pressure tactics
- pretending to diagnose technical problems

## Success Criteria

First 30 days of a pilot:

- at least 80% of missed-call leads receive response within 60 seconds
- at least 50% of reachable qualified leads are routed or booked
- zero severe customer-harm incidents
- all opt-outs honored
- at least one clear recovered booking per active pilot account

Commercial validation:

- at least 3 pilot customers agree to pay after trial
- at least one customer reports recovered revenue higher than monthly fee
- onboarding can be completed in less than 2 hours of customer time
