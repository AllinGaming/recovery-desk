# Metrics And Experiments

This document defines how to measure whether Revenue Recovery Desk is working.

## North Star Metric

Qualified recovered bookings per active account per month.

Definition:

- recovered booking means the product contacted, revived, or routed a lead that was at risk of being lost
- qualified means it matches configured service type and service area
- booked means an appointment was scheduled or owner confirmed a job opportunity

## Business Metrics

Track:

- monthly recurring revenue
- setup revenue
- gross margin
- churn
- customer acquisition cost
- payback period
- average revenue per account
- expansion by location or workflow

## Product Metrics

### Lead Capture

- missed calls captured
- web leads captured
- estimates imported
- duplicate rate
- invalid lead rate

### Speed

- median response time
- percent responded within 60 seconds
- callback time
- escalation time

### Conversion

- contact rate
- qualification rate
- booking rate
- estimate revival rate
- customer reactivation rate
- review request conversion

### Quality

- opt-out rate
- human correction rate
- escalation rate
- failed message rate
- duplicate booking count
- severe incident count

### Revenue

- captured opportunity value
- booked opportunity value
- confirmed won revenue
- estimated recovered revenue
- revenue recovered per account
- revenue recovered per dollar charged

## Attribution Rules

Use conservative attribution.

### Low Attribution

The product touched the opportunity but did not clearly drive the outcome.

Example:

- customer replied to SMS but owner booked manually later.

### Medium Attribution

The product helped recover or route the lead.

Example:

- missed call received immediate SMS, customer replied, owner called back and booked.

### High Attribution

The product directly booked or revived the opportunity.

Example:

- missed call received SMS, customer answered qualification questions, system booked appointment.

## Pilot Success Metrics

A pilot is successful if:

- customer remains willing to forward calls
- at least one recovered booking is clearly documented
- customer experience is acceptable
- staff trust the workflow
- owner agrees to continue paying

Minimum quantitative targets:

- 80% of eligible missed calls receive response within 60 seconds
- 50% of responsive qualified leads are booked or routed
- 0 severe incidents
- 100% STOP opt-outs honored

## Experiments

### Experiment 1: Vertical Selection

Question:

- Which vertical feels the most pain and pays fastest?

Test:

- interview 5 HVAC, 5 plumbing, 5 garage-door, and 5 roofing businesses
- run missed-revenue audit where possible

Decision:

- choose the vertical with the clearest combination of pain, access, trust, and willingness to pay

### Experiment 2: SMS-Only Recovery

Question:

- Is immediate SMS enough to recover value without AI voice?

Test:

- use missed-call SMS and human follow-up for 14 days

Decision:

- if conversion is strong, delay voice and build dashboard/reporting first
- if many leads need calls, prioritize callback

### Experiment 3: Callback Timing

Question:

- When should the system call back?

Variants:

- immediate callback after missed call
- SMS first, callback after 3 minutes
- SMS only with owner alert

Measure:

- contact rate
- customer complaints
- booking rate
- owner preference

### Experiment 4: Offer And Pricing

Question:

- Which offer closes fastest?

Variants:

- USD 499/month flat
- USD 500 setup plus USD 499/month
- monthly plus success fee
- guarantee based on recovered value

Measure:

- close rate
- objections
- perceived risk
- willingness to continue

### Experiment 5: Estimate Follow-Up Value

Question:

- Is estimate follow-up more valuable than missed-call recovery for roofing or larger jobs?

Test:

- import open estimates for 2 businesses
- send approved follow-up sequence
- track accepted or revived estimates

Decision:

- add estimate follow-up to core product if revival value is high

## Quality Review Process

During pilots:

- review every booked conversation
- review every escalation
- review all opt-outs
- inspect failed messages daily
- send weekly report manually after review

After productization:

- sample 10% of conversations
- review all severe-risk categories
- maintain automated tests for agent policies
- run regression tests on prompts and classifiers

## Severe Incident Definition

Severe incidents include:

- ignored opt-out
- emergency not escalated
- incorrect confirmed booking
- unsupported price promise
- repeated unwanted calls or texts
- confidential data exposed to wrong customer
- offensive or manipulative customer message

Any severe incident should trigger:

1. pause affected workflow if needed
2. notify internal owner
3. review transcript and logs
4. correct customer/business record
5. update tests or rules
6. document incident

## Reporting Template

Weekly report should include:

```text
Revenue Recovery Report

Period: {{start_date}} to {{end_date}}

Missed calls captured: {{count}}
Web leads responded to: {{count}}
Qualified opportunities: {{count}}
Booked appointments: {{count}}
Open escalations: {{count}}
Opt-outs: {{count}}

Estimated booked opportunity value: {{amount}}
Confirmed won revenue: {{amount_if_known}}

Notable recovered opportunities:
- {{lead_summary}}
- {{lead_summary}}

Recommended next actions:
- {{action}}
- {{action}}
```

## Decision Thresholds

Proceed with MVP build if:

- at least 3 businesses say the pain is urgent
- at least 1 business is willing to pay or pilot with setup effort
- workflow can be operated manually
- no major legal/compliance blocker appears

Proceed with voice AI if:

- SMS-only recovery leaves meaningful value uncaptured
- owners accept automated callback
- call scripts pass quality review
- callback improves booking or contact rate

Proceed with CRM integration if:

- at least 3 paying or serious pilot customers use the same CRM
- manual import/export becomes a bottleneck
- integration improves attribution or reduces churn
