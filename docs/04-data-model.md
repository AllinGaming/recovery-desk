# Data Model

This document outlines the core entities for Revenue Recovery Desk. It is not a final schema, but it should guide implementation.

## Design Principles

- Keep lead, contact, conversation, and recovery events separate.
- Preserve raw provider events for debugging.
- Store structured extracted fields separately from transcripts.
- Make consent and opt-out status first-class.
- Track conservative revenue attribution.

## Core Entities

### Account

Represents the paying business.

Fields:

- id
- name
- status: onboarding, active, paused, canceled
- billing_plan
- timezone
- created_at
- updated_at

### Location

Represents a business location or service area.

Fields:

- id
- account_id
- name
- phone_number
- service_area
- timezone
- business_hours
- after_hours_policy
- emergency_policy
- status

### User

Represents dashboard users.

Fields:

- id
- account_id
- email
- name
- role: owner, manager, operator, admin
- status
- created_at

### Contact

Represents an end customer or prospect.

Fields:

- id
- account_id
- first_name
- last_name
- phone
- email
- address
- city
- state
- postal_code
- consent_status
- sms_opt_out
- do_not_contact
- created_at
- updated_at

### Lead

Represents a revenue opportunity.

Fields:

- id
- account_id
- location_id
- contact_id
- source: missed_call, inbound_call, web_form, manual, crm_import, estimate, reactivation
- status: new, contacted, qualifying, qualified, booked, needs_human, disqualified, unreachable, opted_out, duplicate, closed
- service_type
- urgency: emergency, same_day, soon, flexible, unknown
- service_address
- requested_time
- qualification_summary
- disqualification_reason
- estimated_value
- attribution_status: captured, booked, won, lost, unknown
- created_at
- updated_at

### Conversation

Groups calls, SMS, email, and AI or human messages related to a lead.

Fields:

- id
- account_id
- lead_id
- contact_id
- channel: sms, voice, email, mixed
- status: open, waiting_on_customer, waiting_on_business, closed
- last_message_at
- summary
- created_at
- updated_at

### Message

Represents a single SMS, email, or internal note.

Fields:

- id
- conversation_id
- direction: inbound, outbound, internal
- channel: sms, email, system
- provider
- provider_message_id
- body
- delivery_status
- sent_by: ai, human, system
- created_at

### Call

Represents a phone call.

Fields:

- id
- conversation_id
- lead_id
- direction: inbound, outbound
- provider
- provider_call_id
- from_number
- to_number
- status
- started_at
- ended_at
- duration_seconds
- recording_url
- transcript
- summary
- outcome

### Booking

Represents a scheduled appointment.

Fields:

- id
- account_id
- lead_id
- contact_id
- calendar_provider
- calendar_event_id
- start_time
- end_time
- appointment_window
- status: pending, confirmed, canceled, completed, no_show
- notes
- created_at
- updated_at

### Estimate

Represents a quote or estimate that may be followed up.

Fields:

- id
- account_id
- contact_id
- lead_id
- external_id
- amount
- service_type
- status: open, accepted, declined, expired, unknown
- sent_at
- follow_up_allowed
- next_follow_up_at
- created_at
- updated_at

### RecoveryEvent

Represents evidence that the product recovered or influenced revenue.

Fields:

- id
- account_id
- lead_id
- type: missed_call_captured, web_lead_responded, booking_created, estimate_revived, customer_reactivated, review_requested
- value_estimate
- attribution_level: low, medium, high
- evidence
- occurred_at

### IntegrationConnection

Represents connected external tools.

Fields:

- id
- account_id
- provider: twilio, google_calendar, jobber, housecall_pro, servicetitan, other
- status: connected, error, disconnected
- scopes
- encrypted_credentials_ref
- last_sync_at
- created_at

### Playbook

Represents configured behavior for an account or workflow.

Fields:

- id
- account_id
- workflow_type: missed_call, web_lead, estimate_follow_up, reactivation, review_capture
- status
- config_json
- approved_templates
- created_at
- updated_at

### AgentRun

Represents an AI action or classification.

Fields:

- id
- account_id
- lead_id
- conversation_id
- task_type: classify_intent, extract_fields, summarize, draft_reply, escalation_check
- model
- input_ref
- output_json
- confidence
- status
- error
- created_at

### AuditEvent

Represents important state changes and external actions.

Fields:

- id
- account_id
- actor_type: system, ai, user, provider
- actor_id
- entity_type
- entity_id
- action
- before_json
- after_json
- created_at

## Lead Status Lifecycle

Basic lifecycle:

1. new
2. contacted
3. qualifying
4. qualified
5. booked or needs_human
6. closed

Terminal statuses:

- booked
- disqualified
- unreachable
- opted_out
- duplicate
- closed

Status definitions:

- new: lead created but no contact attempt completed.
- contacted: outbound response sent or call placed.
- qualifying: customer is engaged and fields are being collected.
- qualified: lead matches service area and service type.
- booked: appointment has been scheduled.
- needs_human: automation cannot safely continue.
- disqualified: lead is not a fit.
- unreachable: no response after allowed attempts.
- opted_out: contact opted out.
- duplicate: merged or suppressed due to duplicate.
- closed: manually closed after outcome known.

## Attribution Model

Revenue estimates should be conservative and explainable.

### Captured

The product established contact with a lead that otherwise appeared missed.

Evidence:

- missed call event
- outbound SMS or callback
- customer response

### Booked

The product helped schedule an appointment.

Evidence:

- calendar event
- confirmation message
- owner confirmation

### Won

The job was completed or accepted.

Evidence:

- CRM status
- owner confirmation
- payment/job import

## Deduplication Rules

Potential duplicate if:

- same phone number
- same account
- active lead within configured time window
- same service address

Default behavior:

- append new events to existing active lead
- do not send duplicate immediate SMS if one was recently sent
- show duplicate warning to staff

## Consent And Suppression

Contact-level flags:

- consent_status
- sms_opt_out
- do_not_contact

Lead-level suppression:

- suppress_sms
- suppress_calls
- suppression_reason

Provider-level records:

- raw STOP message
- opt-out timestamp
- opt-out source

## Event Examples

Example missed-call recovery event:

```json
{
  "type": "missed_call_captured",
  "value_estimate": 450,
  "attribution_level": "medium",
  "evidence": {
    "call_id": "call_123",
    "lead_id": "lead_123",
    "customer_replied": true,
    "booking_id": "booking_123"
  }
}
```

Example escalation event:

```json
{
  "actor_type": "system",
  "entity_type": "lead",
  "action": "escalated",
  "after_json": {
    "reason": "customer_requested_exact_price",
    "priority": "medium"
  }
}
```
