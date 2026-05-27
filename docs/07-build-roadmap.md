# Build Roadmap

The roadmap prioritizes paid validation before a full SaaS build.

## Phase 0: Documentation

Status: in progress.

Goals:

- define product thesis
- document workflows
- document agent behavior
- define architecture and data model
- prepare validation plan

Exit criteria:

- docs are complete enough for future agents and developers
- MVP scope is clear
- first validation questions are defined

## Phase 1: Customer Validation

Goal: confirm the pain, buyer, workflow, and pricing before building.

Target:

- 10 owner/operator interviews
- 3 missed-revenue audits
- 1-2 paid or near-paid pilots

Questions to answer:

- Which vertical has the clearest pain?
- How many calls are missed weekly?
- How often do missed calls become lost jobs?
- What is the average job value?
- Who handles after-hours calls?
- What tools do they use?
- What would make them trust automation?
- What workflow should stay human?
- What price feels obvious if value is proven?

Deliverables:

- interview notes
- pilot design
- selected first vertical
- first approved scripts
- list of must-have integrations

## Phase 2: Concierge Pilot

Goal: recover revenue manually with light automation.

Implementation can be simple:

- Twilio number
- call forwarding
- SMS templates
- shared Google Calendar
- spreadsheet or Airtable for leads
- manual weekly report
- human review for every conversation

What to learn:

- real customer language
- real lead categories
- booking constraints
- common escalation reasons
- owner reporting expectations
- compliance and consent friction

Exit criteria:

- at least 3 recovered opportunities
- at least 1 paying customer
- repeatable workflow documented
- owner agrees the report reflects real value

## Phase 3: MVP Application

Goal: build the smallest software product that reduces manual work and supports multiple pilots.

### MVP Features

Account setup:

- account
- location
- services
- service area
- business hours
- escalation contact

Lead intake:

- Twilio missed-call webhook
- manual lead creation
- web-form webhook endpoint

Messaging:

- immediate SMS response
- inbound SMS handling
- STOP opt-out handling
- conversation timeline

Workflow:

- lead status state machine
- field extraction
- escalation detection
- human task creation
- manual booking outcome tracking
- Google Calendar booking if direct scheduling is included in the pilot

Dashboard:

- lead list
- lead detail
- conversation timeline
- open escalations
- bookings
- basic metrics

Reporting:

- weekly report draft
- recovered revenue estimate
- exportable CSV

### MVP Non-Features

Do not include:

- advanced voice AI
- all CRM integrations
- billing automation
- mobile app
- no-code builder
- technician routing
- multi-language support

## Phase 4: Voice Callback

Goal: add AI callback after SMS recovery is working.

Start with:

- narrow callback script
- limited call attempts
- transcript capture
- human review
- emergency and pricing escalation

Do not let the voice agent:

- quote final prices
- override availability
- dispatch unsupported emergencies
- claim to be human

Exit criteria:

- callback improves booking rate
- severe incident count remains zero
- owners approve call quality

## Phase 5: Estimate Follow-Up

Goal: recover revenue from open quotes.

Start with:

- CSV import or manual estimate entry
- SMS follow-up sequence
- human routing for pricing or scope questions
- accepted/declined status tracking

Later:

- CRM estimate sync
- email follow-up
- salesperson assignment
- attribution to estimate value

## Phase 6: First CRM Integration

Goal: reduce manual operations for the most common pilot CRM.

Pick one based on real customer data:

- Jobber
- Housecall Pro
- ServiceTitan
- Service Fusion
- FieldEdge

Integration should start read-heavy:

- customers
- jobs
- estimates
- status updates

Only add write actions after safety checks are mature.

## Phase 7: Productization

Goal: make onboarding and operations repeatable.

Build:

- self-serve script approval
- business rule configuration
- integration health dashboard
- billing
- role permissions
- customer success playbooks
- automated weekly reports
- model evaluation suite

## First Engineering Sprint

Recommended sprint once build begins:

1. Initialize app repo.
2. Add auth and account/location models.
3. Add Twilio webhook for inbound calls and SMS.
4. Create lead and conversation timeline.
5. Send missed-call SMS template.
6. Add STOP opt-out handling.
7. Build dashboard lead list/detail.
8. Add manual status changes.
9. Add event log.
10. Deploy staging environment.

Sprint acceptance:

- a test call creates a lead
- a test missed call sends SMS
- an inbound reply appears in dashboard
- STOP suppresses future SMS
- staff can mark lead booked or needs human
- recovered value appears in a simple report

## Technical Debt To Avoid Early

Avoid:

- hardcoding one business into core logic
- mixing raw provider payloads with normalized entities
- sending messages without event logs
- letting AI write directly to critical tables without validation
- building integrations before pilots prove need
- treating revenue estimates as actual revenue

## Decision Gates

After validation:

- If owners do not care about missed calls, switch wedge to estimate follow-up.
- If owners care but will not forward calls, build audit/reporting first.
- If SMS alone converts, delay voice agent.
- If phone trust is high, add callback earlier.
- If one CRM dominates pilots, integrate it.
- If no one will pay at least USD 499/month, revisit segment or value prop.
