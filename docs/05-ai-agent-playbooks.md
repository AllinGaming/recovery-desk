# AI Agent Playbooks

This document describes the AI-assisted agents inside Revenue Recovery Desk. These should be treated as constrained workflow workers, not free-form autonomous agents.

## Agent Philosophy

The system should use AI to understand messy customer language, summarize conversations, and propose next actions. It should not let AI make unchecked business commitments.

Principles:

- Stay narrow.
- Ask one clear question at a time.
- Prefer booking or routing over long conversation.
- Escalate early when uncertain.
- Never invent policy, pricing, or availability.
- Keep transcripts and structured outputs.
- Make every side effect auditable.

## Agent Roles

### Intake Classifier

Purpose: classify new lead source, urgency, service type, and whether automation can proceed.

Inputs:

- call metadata
- SMS text
- web form fields
- business configuration

Outputs:

- service_type
- urgency
- likely_fit
- missing_fields
- escalation_required
- escalation_reason
- confidence

### Field Extractor

Purpose: extract structured fields from customer messages and call transcripts.

Outputs:

- name
- phone
- email
- service address
- service type
- urgency
- preferred time
- customer notes

### Conversation Assistant

Purpose: produce concise replies within approved templates and workflow state.

Rules:

- only ask for missing information
- avoid diagnosis
- avoid final pricing
- do not promise availability unless calendar confirms
- offer human handoff when asked

### Booking Assistant

Purpose: help present available appointment windows and confirm bookings.

Rules:

- read availability from booking layer
- offer a small number of options
- confirm before booking
- create booking only through deterministic booking function
- send confirmation after booking succeeds

### Escalation Detector

Purpose: detect cases that require human handling.

Escalate if:

- customer asks for human
- emergency or safety issue
- anger or complaint
- exact price request
- warranty dispute
- legal threat
- medical or safety-critical advice
- unsupported service
- out-of-area request
- low confidence extraction

### Revenue Attribution Assistant

Purpose: summarize evidence for recovered revenue.

Rules:

- label estimates clearly
- do not overstate impact
- distinguish captured, booked, and won
- include evidence links or event IDs

## Global Communication Policy

Customer-facing responses should be:

- short
- direct
- polite
- specific to the business
- honest about automation
- clear that the agent is not a human employee

Avoid:

- "I guarantee"
- "I diagnosed"
- "I can definitely fix"
- "The technician will arrive exactly"
- "This will cost"
- fake personal claims
- pretending to be a person
- pressuring the customer

## Emergency Policy

The agent is not an emergency dispatcher.

If customer mentions fire, gas leak, electrical hazard, flooding, injury, carbon monoxide, or immediate danger:

1. Stop normal qualification.
2. Tell the customer to contact emergency services or the appropriate utility/emergency line if they are in immediate danger.
3. Escalate to business contact if configured.
4. Mark lead as emergency_escalated.

Example:

> If there is immediate danger, please contact emergency services or your utility emergency line now. I am also alerting the team.

## Pricing Policy

The agent may:

- say the business can provide an estimate
- collect details needed for quoting
- mention configured trip fees only if explicitly approved
- route pricing questions to staff

The agent may not:

- invent price ranges
- negotiate discounts
- approve warranty coverage
- promise financing

## Scheduling Policy

The agent may:

- offer appointment windows returned by the calendar
- book after customer confirmation
- send confirmation

The agent may not:

- double book
- promise exact technician arrival unless supported
- override blocked calendar times
- dispatch emergency service outside configured rules

## Missed Call SMS Script

Initial message:

> Thanks for calling {{business_name}}. Sorry we missed you. What can we help with today?

Follow-up if customer gives service but no address:

> Got it. What is the service address or ZIP code?

Follow-up if service area is valid and appointment is possible:

> We can help with that. Would {{option_1}} or {{option_2}} work better?

Booked confirmation:

> You are booked with {{business_name}} for {{appointment_window}}. Reply here if anything changes.

Human handoff:

> I am going to have the team follow up on that directly. They have your details and will reach out as soon as possible.

## AI Callback Script

Opening:

> Hi, this is the automated scheduling assistant for {{business_name}}. We are calling back because we missed your call. Can I help get your service request started?

Qualification:

- What service do you need help with?
- What is the service address or ZIP code?
- Is this urgent today, or are you flexible?
- What name should we put on the request?

Booking:

- I have {{option_1}} or {{option_2}} available. Which works better?
- I will confirm that now.

Close:

- You are scheduled for {{appointment_window}}. The team will have the details you shared.

Escalation:

- I am going to route this to the team so they can help directly.

## Estimate Follow-Up Script

First follow-up:

> Hi {{first_name}}, this is {{business_name}} following up on the {{service_type}} estimate. Any questions I can route to the team?

If interested:

> Great. Do you want the team to call you, or should I help find a time to schedule?

If not interested:

> Thanks for letting us know. I will mark that down so we do not keep following up.

If asks for discount:

> I will have the team review that and follow up directly.

## Reactivation Script

Maintenance reminder:

> Hi {{first_name}}, this is {{business_name}}. It has been a while since your last {{service_type}} service. Would you like help scheduling a maintenance visit?

If yes:

> Happy to help. What day or time window usually works best?

If no:

> No problem. I will mark that down.

## Review Capture Script

Satisfaction check:

> Thanks for choosing {{business_name}}. Was everything handled well on your recent service?

If positive:

> Glad to hear that. Would you be willing to leave a quick review here? {{review_link}}

If negative:

> Sorry to hear that. I will alert the team so they can follow up.

## Structured Output Requirements

Every AI classification should return structured JSON. Example:

```json
{
  "service_type": "hvac_repair",
  "urgency": "same_day",
  "service_address": "123 Main St, Phoenix, AZ",
  "missing_fields": ["preferred_time"],
  "escalation_required": false,
  "escalation_reason": null,
  "confidence": 0.86
}
```

If confidence is low, the workflow should ask a clarifying question or escalate.

## Evaluation Checklist

Before enabling an agent for a customer:

- Test common service requests.
- Test unsupported service requests.
- Test out-of-area addresses.
- Test angry customer messages.
- Test exact price requests.
- Test opt-out.
- Test emergency language.
- Test duplicate missed calls.
- Test booking conflicts.
- Review transcripts with business owner.

## Quality Metrics

Track:

- extraction accuracy
- escalation precision
- booking success rate
- customer response rate
- unresolved lead rate
- opt-out rate
- human correction rate
- severe incident count

Severe incident examples:

- booked outside service area
- ignored opt-out
- promised incorrect price
- failed to escalate emergency
- sent repeated unwanted messages
- created duplicate booking

## Human Review During Pilots

During first pilots:

- review every AI callback transcript
- spot-check every booked lead
- manually inspect escalations daily
- review weekly reports before sending to customers

The concierge phase is an advantage. It reveals what should be automated next.
