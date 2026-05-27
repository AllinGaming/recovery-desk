# Quality And Risk Register

This document defines the quality bar for pilots and early implementation. It should be reviewed before launching customer-facing automation.

## Quality Principles

- Recover revenue without creating operational mess.
- Prefer visible human fallback over hidden autonomy.
- Treat every customer communication as a business-critical action.
- Make outcomes auditable.
- Keep revenue claims conservative.
- Do not scale a workflow until it works in a pilot.

## Pilot Readiness Gate

A pilot is ready to launch only when:

- the business has approved SMS and call scripts
- escalation contact is configured and tested
- account can be paused quickly
- lead-level automation can be paused
- STOP/opt-out handling is tested
- quiet hours are configured
- emergency language escalation is tested
- at least one test missed call creates a lead
- at least one test SMS reply appears in the timeline
- owner understands what the system will and will not do
- recovered revenue report format is agreed

## Build Quality Gate

The first software MVP should not be considered ready until:

- inbound webhooks are idempotent
- duplicate active leads are suppressed
- outbound messages are event logged
- inbound messages are event logged
- failed Twilio sends are visible
- opt-outs suppress future automated SMS
- staff can manually override lead status
- staff can pause automation for a lead and account
- severe incident categories are covered by tests
- secrets are not logged

## Communication Quality Gate

Customer-facing messages must:

- identify the business
- be short and clear
- avoid fake human claims
- avoid final pricing unless explicitly configured
- avoid diagnosis or technical certainty
- offer human handoff when needed
- respect opt-outs and quiet hours

Voice callbacks must identify as automated unless legal review and business policy choose a different compliant wording.

## Revenue Quality Gate

Revenue reports must separate:

- captured lead
- booked opportunity
- confirmed won revenue
- estimated recovered value

Rules:

- never report estimated value as confirmed revenue
- use average job value only when actual value is unknown
- label attribution as low, medium, or high
- include evidence for notable recovered opportunities
- let business staff correct outcomes

## Risk Register

### R1: Buyer Does Not Trust Automation

Severity: high.

Likelihood: medium.

Signs:

- owner refuses call forwarding
- owner worries about customer experience
- staff bypasses the workflow

Mitigations:

- start with SMS and owner-routed tasks
- use approved scripts
- show transcripts
- allow lead-level pause
- add voice only after trust is earned

### R2: Compliance Mistake In Outbound Messaging

Severity: high.

Likelihood: medium.

Signs:

- missing consent source
- repeated outbound messages
- promotional reactivation without review
- opt-out not honored

Mitigations:

- build opt-out first
- store consent source
- respect quiet hours
- keep reactivation conservative
- get legal review before scale

### R3: Emergency Or Safety Issue Mishandled

Severity: high.

Likelihood: low to medium.

Signs:

- customer mentions gas, fire, flooding, carbon monoxide, electrical hazard, injury, or immediate danger
- agent continues normal qualification

Mitigations:

- emergency keyword tests
- immediate human escalation
- emergency-safe response template
- severe incident review

### R4: Revenue Attribution Feels Inflated

Severity: medium.

Likelihood: medium.

Signs:

- owner disputes weekly report
- booked opportunity counted as won revenue
- duplicate leads inflate counts

Mitigations:

- conservative attribution levels
- evidence links
- owner correction flow
- separate captured, booked, and won

### R5: Integration Complexity Slows The MVP

Severity: medium.

Likelihood: high.

Signs:

- build stalls on CRM APIs
- every pilot uses different tools
- scheduling rules become too custom

Mitigations:

- start with manual booking outcome tracking
- use Google Calendar only when needed
- defer CRM integration until one system appears in multiple pilots
- operate concierge workflows manually first

### R6: Duplicate Or Incorrect Customer Contact

Severity: medium.

Likelihood: medium.

Signs:

- same caller receives repeated messages
- old customer receives wrong-context message
- two active leads exist for one call

Mitigations:

- dedupe by phone and active time window
- suppress repeated immediate SMS
- show duplicate warning
- preserve contact-level suppression flags

### R7: Model Output Causes Bad Side Effect

Severity: high.

Likelihood: medium.

Signs:

- AI overwrites human-entered field
- AI misclassifies urgency
- AI sends unsupported promise

Mitigations:

- use AI for extraction and recommendations first
- validate before side effects
- do not overwrite higher-confidence human data
- log AgentRun outputs
- test policy prompts

### R8: Pilot Is Too Manual To Scale

Severity: low during validation, medium after first customers.

Likelihood: high.

Signs:

- internal operator must touch every lead
- weekly reports take too long
- onboarding requires too many custom decisions

Mitigations:

- document repeated manual steps
- automate the most frequent repeated task each sprint
- avoid custom workflows unless a paying customer needs them
- build internal admin tools before public self-serve

## Incident Process

For any severe incident:

1. Pause affected workflow if needed.
2. Preserve logs, transcripts, and provider IDs.
3. Notify internal owner.
4. Notify customer business when appropriate.
5. Correct customer or lead state.
6. Add regression test or guardrail.
7. Record incident summary and resolution.

## Go/No-Go Decisions

### Launch First Pilot

Go if:

- one business agrees to forward missed calls
- scripts are approved
- opt-out and escalation tests pass
- owner accepts manual booking outcome tracking

No-go if:

- legal/compliance concern is unresolved
- emergency routing is unclear
- owner expects full autonomy immediately
- escalation contact is not reliable

### Add AI Callback

Go if:

- SMS-only workflow is stable
- owner approved callback script
- call recordings/transcripts can be reviewed
- emergency and pricing escalation tests pass

No-go if:

- owner is uncomfortable with automated calls
- severe incident process is not ready
- callback adds confusion without improving contact rate

### Add CRM Integration

Go if:

- at least three serious pilot customers use the same CRM
- manual import/export is a real bottleneck
- integration improves attribution or reduces staff work

No-go if:

- integration is being built speculatively
- CRM write actions cannot be tested safely
- data ownership or permissions are unclear
