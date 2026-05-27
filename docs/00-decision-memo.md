# Decision Memo

Date: 2026-05-27

Decision: build a vertical revenue recovery system for home-service businesses, starting with missed-call recovery and estimate follow-up.

## Selected Opportunity

Revenue Recovery Desk helps home-service companies recover booked jobs from:

- missed calls
- slow responses to web forms
- unclosed estimates
- dormant past customers
- inconsistent review requests

The first wedge is missed-call and speed-to-lead recovery because it is urgent, easy to understand, and measurable.

## Why This Opportunity

### The Pain Is Concrete

Home-service businesses often pay for demand through Google Local Services Ads, SEO, referrals, trucks, yard signs, and partnerships. When a lead calls and nobody answers, the business may lose work it already paid to create.

Missed calls and slow follow-up are easier to sell against than abstract productivity. The buyer can understand the value in one sentence:

> If we recover two jobs you would have lost, the system pays for itself.

### The Buyer Has Budget

The target customer already pays for:

- phone systems
- answering services
- CRMs
- field-service software
- lead marketplaces
- ads
- dispatch or office staff

This means the product does not need to create a new spending category. It can replace or augment existing revenue operations spend.

### The Product Can Prove ROI

The system can show:

- missed calls captured
- leads contacted
- jobs booked
- estimates revived
- estimated revenue recovered
- transcripts and message history

This creates a direct line from product usage to business value.

### The Category Is Crowded, But The Positioning Is Sharper

"AI receptionist" is crowded. "Revenue recovery desk" is more defensible because it includes the full leak path, not only call answering.

The product should use AI where it helps, but the buyer should feel they are buying recovered revenue, not AI novelty.

## Market Signals

Public market signals as of May 2026 support narrow workflow products over generic AI tools:

- QuickBooks/Intuit reported high regular AI usage among U.S. SMB respondents and noted integration gaps as a major challenge.
- Gartner forecasted rapid adoption of task-specific AI agents in enterprise applications.
- Gartner also warned that many agentic AI projects risk cancellation when ROI is unclear.
- ServiceTitan has public customer stories around AI contact center automation improving booking outcomes.

See root [README.md](../README.md) for source links.

## Why Not A Generic AI Agent Platform

Generic AI agent platforms face several problems:

- Buyers do not know what to automate first.
- ROI is hard to prove.
- Differentiation is weak.
- Setup burden shifts to the customer.
- Incumbent CRMs and automation platforms can copy generic features.

A vertical workflow product can encode the playbook and sell the outcome.

## Why Not Only An AI Receptionist

AI receptionist is a useful wedge, but weak as the whole company:

- It competes with answering services and many new AI voice tools.
- It can be judged on voice quality instead of business outcome.
- It misses other revenue leaks after the first call.
- It can become a feature inside phone systems or CRMs.

The broader product should include missed calls, speed-to-lead, estimate follow-up, customer reactivation, and review capture.

## Initial Narrow Segment

Best first segment:

- U.S.-based home-service businesses.
- 3-20 technicians or trucks.
- Owner-operated or operations-led.
- High average job value.
- Uses phone calls as a primary sales channel.
- Has enough lead volume to notice missed opportunities.

Possible first verticals:

- HVAC
- plumbing
- electrical
- garage-door repair
- roofing
- pest control

Initial recommendation: start with HVAC or plumbing because urgency, ticket size, repeat maintenance, and calendar booking are clear.

## Business Model

Initial service-led pricing:

- Setup fee: USD 500-1,500.
- Monthly fee: USD 499-999 per location.
- Optional success fee: USD 25-75 per qualified booked job.

Suggested pilot guarantee:

> If we do not recover at least the monthly fee in booked work during the pilot, the first monthly fee is waived.

Use conservative attribution so the guarantee is credible.

## Key Risks

### Distribution Risk

The biggest risk is not model quality. It is reaching owners and convincing them to forward calls or connect systems.

Mitigation:

- Start local and service-led.
- Offer a missed-revenue audit.
- Use owner interviews before building deep integrations.

### Trust Risk

Owners may fear that AI will mishandle customers.

Mitigation:

- Start with after-hours and missed-call callbacks.
- Provide transcripts.
- Use strict escalation rules.
- Let the owner approve scripts.

### Integration Risk

Field-service CRMs vary widely.

Mitigation:

- Start with manual booking outcome tracking, Google Calendar if needed, and manual CSV imports.
- Integrate with one CRM only after pilots show demand.

### Compliance Risk

Outbound communications are regulated.

Mitigation:

- Build opt-out handling early.
- Respect quiet hours.
- Get legal review before scale.
- Use transparent language and careful consent flows.

### Attribution Risk

The product may overclaim recovered revenue.

Mitigation:

- Label estimates as estimates.
- Track source events.
- Let owners confirm booked jobs.
- Separate "lead captured," "appointment booked," and "job won."

## Decision

Proceed with documentation, customer validation, and an MVP focused on missed-call and speed-to-lead recovery.

The first implementation should be deliberately narrow, operationally visible, and built around revenue evidence.
