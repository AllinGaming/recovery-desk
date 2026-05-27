import crypto from "node:crypto";

const ACTIVE_LEAD_STATUSES = new Set(["new", "contacted", "qualifying", "qualified", "needs_human"]);
const OPT_OUT_TERMS = new Set(["STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT"]);
const EMERGENCY_TERMS = [
  "fire",
  "gas leak",
  "carbon monoxide",
  "flood",
  "flooding",
  "sparks",
  "electrical hazard",
  "injury",
  "immediate danger"
];
const PRICING_TERMS = ["price", "pricing", "cost", "how much", "quote", "estimate"];
const HUMAN_TERMS = ["human", "person", "someone", "representative", "manager", "call me"];

export function createId(prefix) {
  return `${prefix}_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`;
}

export function normalizePhone(value) {
  if (!value) {
    return "";
  }

  const trimmed = String(value).trim();
  if (trimmed.startsWith("+")) {
    return `+${trimmed.replace(/\D/g, "")}`;
  }

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10) {
    return `+1${digits}`;
  }

  if (digits.length > 0) {
    return `+${digits}`;
  }

  return "";
}

export function isOptOutText(body) {
  return OPT_OUT_TERMS.has(String(body || "").trim().toUpperCase());
}

export function normalizeCallPayload(payload) {
  return {
    provider: payload.provider || "twilio",
    providerCallId: payload.CallSid || payload.callSid || payload.providerCallId || createId("call_provider"),
    from: normalizePhone(payload.From || payload.from),
    to: normalizePhone(payload.To || payload.to),
    status: payload.CallStatus || payload.callStatus || payload.status || "received",
    raw: payload
  };
}

export function normalizeSmsPayload(payload) {
  return {
    provider: payload.provider || "twilio",
    providerMessageId: payload.MessageSid || payload.SmsSid || payload.messageSid || payload.providerMessageId || createId("msg_provider"),
    from: normalizePhone(payload.From || payload.from),
    to: normalizePhone(payload.To || payload.to),
    body: String(payload.Body || payload.body || ""),
    raw: payload
  };
}

export function findAccount(state, accountId) {
  return state.accounts.find((account) => account.id === accountId);
}

export function findLocationByNumber(state, phone) {
  const normalized = normalizePhone(phone);
  return state.locations.find((location) => normalizePhone(location.phone) === normalized);
}

export function getOrCreateContact(state, accountId, phone, now = new Date()) {
  const normalized = normalizePhone(phone);
  let contact = state.contacts.find((item) => item.accountId === accountId && item.phone === normalized);

  if (!contact) {
    const timestamp = now.toISOString();
    contact = {
      id: createId("contact"),
      accountId,
      firstName: "",
      lastName: "",
      phone: normalized,
      email: "",
      address: "",
      postalCode: "",
      consentStatus: "customer_initiated",
      smsOptOut: false,
      doNotContact: false,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    state.contacts.push(contact);
  }

  return contact;
}

export function findActiveLead(state, accountId, contactId, now = new Date(), dedupeHours = 24) {
  const cutoff = now.getTime() - dedupeHours * 60 * 60 * 1000;
  return state.leads.find((lead) => {
    if (lead.accountId !== accountId || lead.contactId !== contactId) {
      return false;
    }

    if (!ACTIVE_LEAD_STATUSES.has(lead.status)) {
      return false;
    }

    return new Date(lead.createdAt).getTime() >= cutoff;
  });
}

export function getOrCreateConversation(state, accountId, leadId, contactId, now = new Date()) {
  let conversation = state.conversations.find((item) => item.leadId === leadId);
  if (!conversation) {
    const timestamp = now.toISOString();
    conversation = {
      id: createId("conv"),
      accountId,
      leadId,
      contactId,
      channel: "mixed",
      status: "open",
      lastMessageAt: timestamp,
      summary: "",
      createdAt: timestamp,
      updatedAt: timestamp
    };
    state.conversations.push(conversation);
  }

  return conversation;
}

export function addAuditEvent(state, event) {
  state.auditEvents.push({
    id: createId("audit"),
    actorType: event.actorType || "system",
    actorId: event.actorId || "",
    accountId: event.accountId || "",
    entityType: event.entityType || "",
    entityId: event.entityId || "",
    action: event.action,
    before: event.before || null,
    after: event.after || null,
    createdAt: event.createdAt || new Date().toISOString()
  });
}

export function addProviderEvent(state, event) {
  state.providerEvents.push({
    id: createId("provider"),
    provider: event.provider,
    type: event.type,
    providerEventId: event.providerEventId,
    raw: event.raw,
    createdAt: event.createdAt || new Date().toISOString()
  });
}

export function parseTimeToMinutes(value) {
  const [hours, minutes] = String(value || "00:00").split(":").map(Number);
  return hours * 60 + minutes;
}

export function getLocalMinutes(date, timezone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone || "UTC",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit"
  }).formatToParts(date);

  const hour = Number(parts.find((part) => part.type === "hour")?.value || 0) % 24;
  const minute = Number(parts.find((part) => part.type === "minute")?.value || 0);
  return hour * 60 + minute;
}

export function isWithinQuietHours(location, now = new Date()) {
  const quietHours = location.quietHours || {};
  if (!quietHours.enabled) {
    return false;
  }

  const current = getLocalMinutes(now, location.timezone);
  const start = parseTimeToMinutes(quietHours.start);
  const end = parseTimeToMinutes(quietHours.end);

  if (start === end) {
    return false;
  }

  if (start < end) {
    return current >= start && current < end;
  }

  return current >= start || current < end;
}

export function renderTemplate(template, values) {
  return String(template || "").replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => {
    return values[key] ?? "";
  });
}

export function canSendMissedCallSms(state, { account, location, contact, lead, now = new Date() }) {
  if (!account || account.status !== "active") {
    return { allowed: false, reason: "account_not_active" };
  }

  if (account.automationPaused) {
    return { allowed: false, reason: "account_automation_paused" };
  }

  if (!location || location.status !== "active") {
    return { allowed: false, reason: "location_not_active" };
  }

  if (contact.smsOptOut) {
    return { allowed: false, reason: "contact_sms_opted_out" };
  }

  if (contact.doNotContact) {
    return { allowed: false, reason: "contact_do_not_contact" };
  }

  if (lead.automationPaused) {
    return { allowed: false, reason: "lead_automation_paused" };
  }

  if (isWithinQuietHours(location, now)) {
    return { allowed: false, reason: "quiet_hours" };
  }

  if (!location.templates?.missedCallSms) {
    return { allowed: false, reason: "missing_template" };
  }

  const conversation = state.conversations.find((item) => item.leadId === lead.id);
  const recentOutbound = state.messages.some((message) => {
    if (message.conversationId !== conversation?.id || message.direction !== "outbound") {
      return false;
    }

    const ageMs = now.getTime() - new Date(message.createdAt).getTime();
    return ageMs < 30 * 60 * 1000;
  });

  if (recentOutbound) {
    return { allowed: false, reason: "recent_outbound_suppressed" };
  }

  return { allowed: true, reason: "allowed" };
}

export async function handleInboundCall(state, payload, { smsProvider, now = new Date() } = {}) {
  const timestamp = now.toISOString();
  const event = normalizeCallPayload(payload);
  addProviderEvent(state, {
    provider: event.provider,
    type: "inbound_call",
    providerEventId: event.providerCallId,
    raw: event.raw,
    createdAt: timestamp
  });

  const location = findLocationByNumber(state, event.to);
  if (!location) {
    addAuditEvent(state, {
      action: "provider_event_unmatched_location",
      entityType: "provider_event",
      entityId: event.providerCallId,
      after: { to: event.to },
      createdAt: timestamp
    });
    return { ok: false, reason: "unknown_location" };
  }

  const account = findAccount(state, location.accountId);
  const contact = getOrCreateContact(state, location.accountId, event.from, now);
  let lead = findActiveLead(state, location.accountId, contact.id, now);
  const duplicate = Boolean(lead);

  if (!lead) {
    lead = {
      id: createId("lead"),
      accountId: location.accountId,
      locationId: location.id,
      contactId: contact.id,
      source: "missed_call",
      status: "new",
      serviceType: "unknown",
      urgency: "unknown",
      serviceAddress: "",
      requestedTime: "",
      qualificationSummary: "",
      disqualificationReason: "",
      estimatedValue: account?.averageJobValue || 0,
      attributionStatus: "captured",
      automationPaused: false,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    state.leads.push(lead);
  }

  const conversation = getOrCreateConversation(state, location.accountId, lead.id, contact.id, now);
  const call = {
    id: createId("call"),
    conversationId: conversation.id,
    leadId: lead.id,
    direction: "inbound",
    provider: event.provider,
    providerCallId: event.providerCallId,
    from: event.from,
    to: event.to,
    status: event.status,
    startedAt: timestamp,
    endedAt: "",
    durationSeconds: 0,
    recordingUrl: "",
    transcript: "",
    summary: duplicate ? "Duplicate missed call attached to active lead." : "Missed call captured.",
    outcome: "missed_call_captured"
  };
  state.calls.push(call);
  conversation.lastMessageAt = timestamp;
  conversation.updatedAt = timestamp;

  addAuditEvent(state, {
    accountId: location.accountId,
    entityType: "lead",
    entityId: lead.id,
    action: duplicate ? "missed_call_attached_to_active_lead" : "missed_call_lead_created",
    after: { contactId: contact.id, callId: call.id },
    createdAt: timestamp
  });

  const eligibility = canSendMissedCallSms(state, { account, location, contact, lead, now });
  if (!eligibility.allowed) {
    addAuditEvent(state, {
      accountId: location.accountId,
      entityType: "lead",
      entityId: lead.id,
      action: "missed_call_sms_suppressed",
      after: { reason: eligibility.reason },
      createdAt: timestamp
    });
    return { ok: true, leadId: lead.id, contactId: contact.id, smsSent: false, reason: eligibility.reason };
  }

  const body = renderTemplate(location.templates.missedCallSms, {
    business_name: location.name
  });

  try {
    const sent = await smsProvider.sendSms({
      to: contact.phone,
      from: location.phone,
      body,
      accountId: location.accountId,
      leadId: lead.id,
      contactId: contact.id,
      conversationId: conversation.id
    });
    state.messages.push({
      id: createId("msg"),
      conversationId: conversation.id,
      direction: "outbound",
      channel: "sms",
      provider: sent.provider,
      providerMessageId: sent.providerMessageId,
      body,
      deliveryStatus: sent.status,
      sentBy: "system",
      createdAt: timestamp
    });
    lead.status = "contacted";
    lead.updatedAt = timestamp;
    conversation.lastMessageAt = timestamp;
    conversation.updatedAt = timestamp;
    addAuditEvent(state, {
      accountId: location.accountId,
      entityType: "lead",
      entityId: lead.id,
      action: "missed_call_sms_sent",
      after: { providerMessageId: sent.providerMessageId },
      createdAt: timestamp
    });
    return { ok: true, leadId: lead.id, contactId: contact.id, smsSent: true };
  } catch (error) {
    state.messages.push({
      id: createId("msg"),
      conversationId: conversation.id,
      direction: "outbound",
      channel: "sms",
      provider: smsProvider?.name || "unknown",
      providerMessageId: "",
      body,
      deliveryStatus: "failed",
      sentBy: "system",
      error: error.message,
      createdAt: timestamp
    });
    addAuditEvent(state, {
      accountId: location.accountId,
      entityType: "lead",
      entityId: lead.id,
      action: "missed_call_sms_failed",
      after: { error: error.message },
      createdAt: timestamp
    });
    return { ok: false, leadId: lead.id, contactId: contact.id, smsSent: false, reason: "sms_failed" };
  }
}

export function extractLeadFields(body) {
  const text = String(body || "");
  const lower = text.toLowerCase();
  const fields = {
    serviceType: "",
    urgency: "",
    postalCode: "",
    serviceAddress: "",
    requestedTime: "",
    confidence: 0.4
  };

  if (/(air conditioning|a\/c|ac|hvac|heat|heating|furnace|boiler)/i.test(text)) {
    fields.serviceType = "hvac_repair";
    fields.confidence += 0.2;
  } else if (/(plumb|toilet|sink|drain|water heater)/i.test(text)) {
    fields.serviceType = "plumbing";
    fields.confidence += 0.2;
  } else if (/(electric|breaker|outlet|panel)/i.test(text)) {
    fields.serviceType = "electrical";
    fields.confidence += 0.2;
  }

  if (/(emergency|urgent|now|asap|today|same day)/i.test(text)) {
    fields.urgency = lower.includes("emergency") ? "emergency" : "same_day";
    fields.confidence += 0.15;
  } else if (/(tomorrow|this week|soon)/i.test(text)) {
    fields.urgency = "soon";
  } else if (/(next week|flexible|any time|anytime)/i.test(text)) {
    fields.urgency = "flexible";
  }

  const zip = text.match(/\b\d{5}(?:-\d{4})?\b/);
  if (zip) {
    fields.postalCode = zip[0].slice(0, 5);
    fields.confidence += 0.1;
  }

  const address = text.match(/\b\d{1,6}\s+[A-Za-z0-9 .'-]+(?:street|st|avenue|ave|road|rd|drive|dr|lane|ln|blvd|boulevard|court|ct)\b/i);
  if (address) {
    fields.serviceAddress = address[0];
    fields.confidence += 0.1;
  }

  const requestedTime = text.match(/\b(today|tomorrow|morning|afternoon|evening|next week|this week)\b/i);
  if (requestedTime) {
    fields.requestedTime = requestedTime[0].toLowerCase();
  }

  fields.confidence = Math.min(fields.confidence, 0.95);
  return fields;
}

export function detectEscalation(body, fields = {}) {
  const lower = String(body || "").toLowerCase();
  const has = (terms) => terms.some((term) => lower.includes(term));

  if (has(EMERGENCY_TERMS) || fields.urgency === "emergency") {
    return { required: true, reason: "emergency_or_safety", priority: "high" };
  }

  if (has(HUMAN_TERMS)) {
    return { required: true, reason: "human_requested", priority: "high" };
  }

  if (has(PRICING_TERMS)) {
    return { required: true, reason: "pricing_question", priority: "medium" };
  }

  if (fields.confidence && fields.confidence < 0.45) {
    return { required: true, reason: "low_confidence", priority: "low" };
  }

  return { required: false, reason: "", priority: "" };
}

export function updateLeadWithExtractedFields(state, lead, contact, fields, now = new Date()) {
  const timestamp = now.toISOString();
  const before = { ...lead };

  if (fields.serviceType && (!lead.serviceType || lead.serviceType === "unknown")) {
    lead.serviceType = fields.serviceType;
  }

  if (fields.urgency && (!lead.urgency || lead.urgency === "unknown")) {
    lead.urgency = fields.urgency;
  }

  if (fields.serviceAddress && !lead.serviceAddress) {
    lead.serviceAddress = fields.serviceAddress;
    contact.address = fields.serviceAddress;
  }

  if (fields.postalCode && !contact.postalCode) {
    contact.postalCode = fields.postalCode;
  }

  if (fields.requestedTime && !lead.requestedTime) {
    lead.requestedTime = fields.requestedTime;
  }

  lead.updatedAt = timestamp;
  contact.updatedAt = timestamp;

  addAuditEvent(state, {
    accountId: lead.accountId,
    entityType: "lead",
    entityId: lead.id,
    action: "lead_fields_extracted",
    before,
    after: {
      serviceType: lead.serviceType,
      urgency: lead.urgency,
      serviceAddress: lead.serviceAddress,
      requestedTime: lead.requestedTime,
      postalCode: contact.postalCode,
      confidence: fields.confidence
    },
    createdAt: timestamp
  });
}

export function handleInboundSms(state, payload, { now = new Date() } = {}) {
  const timestamp = now.toISOString();
  const event = normalizeSmsPayload(payload);
  addProviderEvent(state, {
    provider: event.provider,
    type: "inbound_sms",
    providerEventId: event.providerMessageId,
    raw: event.raw,
    createdAt: timestamp
  });

  const location = findLocationByNumber(state, event.to);
  if (!location) {
    addAuditEvent(state, {
      action: "sms_unmatched_location",
      entityType: "provider_event",
      entityId: event.providerMessageId,
      after: { to: event.to },
      createdAt: timestamp
    });
    return { ok: false, reason: "unknown_location" };
  }

  const contact = getOrCreateContact(state, location.accountId, event.from, now);
  let lead = findActiveLead(state, location.accountId, contact.id, now);
  if (!lead) {
    lead = {
      id: createId("lead"),
      accountId: location.accountId,
      locationId: location.id,
      contactId: contact.id,
      source: "inbound_sms",
      status: "qualifying",
      serviceType: "unknown",
      urgency: "unknown",
      serviceAddress: "",
      requestedTime: "",
      qualificationSummary: "",
      disqualificationReason: "",
      estimatedValue: findAccount(state, location.accountId)?.averageJobValue || 0,
      attributionStatus: "captured",
      automationPaused: false,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    state.leads.push(lead);
  }

  const conversation = getOrCreateConversation(state, location.accountId, lead.id, contact.id, now);
  state.messages.push({
    id: createId("msg"),
    conversationId: conversation.id,
    direction: "inbound",
    channel: "sms",
    provider: event.provider,
    providerMessageId: event.providerMessageId,
    body: event.body,
    deliveryStatus: "received",
    sentBy: "customer",
    createdAt: timestamp
  });
  conversation.lastMessageAt = timestamp;
  conversation.updatedAt = timestamp;

  if (isOptOutText(event.body)) {
    contact.smsOptOut = true;
    contact.updatedAt = timestamp;
    lead.status = "opted_out";
    lead.updatedAt = timestamp;
    addAuditEvent(state, {
      accountId: location.accountId,
      entityType: "contact",
      entityId: contact.id,
      action: "sms_opt_out_received",
      after: { leadId: lead.id, term: event.body.trim() },
      createdAt: timestamp
    });
    return { ok: true, leadId: lead.id, contactId: contact.id, optedOut: true };
  }

  const fields = extractLeadFields(event.body);
  state.agentRuns.push({
    id: createId("agent"),
    accountId: location.accountId,
    leadId: lead.id,
    conversationId: conversation.id,
    taskType: "extract_fields",
    model: "deterministic-mvp",
    inputRef: event.providerMessageId,
    output: fields,
    confidence: fields.confidence,
    status: "completed",
    error: "",
    createdAt: timestamp
  });
  updateLeadWithExtractedFields(state, lead, contact, fields, now);

  const escalation = detectEscalation(event.body, fields);
  if (escalation.required) {
    lead.status = "needs_human";
    lead.updatedAt = timestamp;
    addAuditEvent(state, {
      accountId: location.accountId,
      entityType: "lead",
      entityId: lead.id,
      action: "lead_escalated",
      after: escalation,
      createdAt: timestamp
    });
    return { ok: true, leadId: lead.id, contactId: contact.id, escalation };
  }

  if (lead.status === "contacted" || lead.status === "new") {
    lead.status = "qualifying";
    lead.updatedAt = timestamp;
  }

  return { ok: true, leadId: lead.id, contactId: contact.id, fields };
}

export function markLeadStatus(state, leadId, status, { note = "", now = new Date() } = {}) {
  const lead = state.leads.find((item) => item.id === leadId);
  if (!lead) {
    return { ok: false, reason: "lead_not_found" };
  }

  const timestamp = now.toISOString();
  const before = { status: lead.status };
  lead.status = status;
  lead.updatedAt = timestamp;
  addAuditEvent(state, {
    accountId: lead.accountId,
    entityType: "lead",
    entityId: lead.id,
    action: "lead_status_updated",
    before,
    after: { status, note },
    createdAt: timestamp
  });
  return { ok: true, leadId: lead.id, status };
}

export function addInternalNote(state, leadId, body, { now = new Date() } = {}) {
  const lead = state.leads.find((item) => item.id === leadId);
  if (!lead) {
    return { ok: false, reason: "lead_not_found" };
  }

  const conversation = getOrCreateConversation(state, lead.accountId, lead.id, lead.contactId, now);
  const timestamp = now.toISOString();
  state.messages.push({
    id: createId("msg"),
    conversationId: conversation.id,
    direction: "internal",
    channel: "system",
    provider: "local",
    providerMessageId: "",
    body,
    deliveryStatus: "recorded",
    sentBy: "human",
    createdAt: timestamp
  });
  addAuditEvent(state, {
    accountId: lead.accountId,
    entityType: "lead",
    entityId: lead.id,
    action: "internal_note_added",
    after: { body },
    createdAt: timestamp
  });
  return { ok: true, leadId: lead.id };
}

export function markLeadBooked(state, leadId, { startTime = "", estimatedValue, notes = "", now = new Date() } = {}) {
  const lead = state.leads.find((item) => item.id === leadId);
  if (!lead) {
    return { ok: false, reason: "lead_not_found" };
  }

  const account = findAccount(state, lead.accountId);
  const timestamp = now.toISOString();
  const value = Number.isFinite(Number(estimatedValue)) && Number(estimatedValue) > 0
    ? Number(estimatedValue)
    : lead.estimatedValue || account?.averageJobValue || 0;

  const booking = {
    id: createId("booking"),
    accountId: lead.accountId,
    leadId: lead.id,
    contactId: lead.contactId,
    calendarProvider: "manual",
    calendarEventId: "",
    startTime,
    endTime: "",
    appointmentWindow: startTime || "manual",
    status: "confirmed",
    notes,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  state.bookings.push(booking);

  lead.status = "booked";
  lead.attributionStatus = "booked";
  lead.estimatedValue = value;
  lead.updatedAt = timestamp;

  const recoveryEvent = {
    id: createId("recovery"),
    accountId: lead.accountId,
    leadId: lead.id,
    type: "booking_created",
    valueEstimate: value,
    attributionLevel: "high",
    evidence: {
      bookingId: booking.id,
      source: lead.source,
      manual: true
    },
    occurredAt: timestamp
  };
  state.recoveryEvents.push(recoveryEvent);

  addAuditEvent(state, {
    accountId: lead.accountId,
    entityType: "lead",
    entityId: lead.id,
    action: "lead_marked_booked",
    after: { bookingId: booking.id, valueEstimate: value },
    createdAt: timestamp
  });

  return { ok: true, leadId: lead.id, bookingId: booking.id, recoveryEventId: recoveryEvent.id };
}

export function createWeeklyReport(state, accountId = "acct_demo") {
  const leads = state.leads.filter((lead) => lead.accountId === accountId);
  const recoveryEvents = state.recoveryEvents.filter((event) => event.accountId === accountId);
  const contactIds = new Set(leads.map((lead) => lead.contactId));
  const optedOut = state.contacts.filter((contact) => contact.accountId === accountId && contactIds.has(contact.id) && contact.smsOptOut);

  const estimatedBookedValue = recoveryEvents
    .filter((event) => event.type === "booking_created")
    .reduce((sum, event) => sum + Number(event.valueEstimate || 0), 0);

  return {
    accountId,
    missedCallsCaptured: state.calls.filter((call) => leads.some((lead) => lead.id === call.leadId)).length,
    leadsContacted: leads.filter((lead) => ["contacted", "qualifying", "qualified", "needs_human", "booked"].includes(lead.status)).length,
    responsiveLeads: state.messages.filter((message) => message.direction === "inbound" && leads.some((lead) => {
      const conversation = state.conversations.find((item) => item.id === message.conversationId);
      return conversation?.leadId === lead.id;
    })).length,
    bookedLeads: leads.filter((lead) => lead.status === "booked").length,
    openEscalations: leads.filter((lead) => lead.status === "needs_human").length,
    optOuts: optedOut.length,
    estimatedBookedOpportunityValue: estimatedBookedValue,
    confirmedWonRevenue: 0,
    notableRecoveredOpportunities: recoveryEvents.slice(-5).map((event) => ({
      leadId: event.leadId,
      type: event.type,
      valueEstimate: event.valueEstimate,
      attributionLevel: event.attributionLevel
    }))
  };
}

export function buildDashboardView(state, accountId = "acct_demo") {
  const report = createWeeklyReport(state, accountId);
  const contactsById = new Map(state.contacts.map((contact) => [contact.id, contact]));
  const conversationsByLead = new Map(state.conversations.map((conversation) => [conversation.leadId, conversation]));
  const messagesByConversation = new Map();

  for (const message of state.messages) {
    if (!messagesByConversation.has(message.conversationId)) {
      messagesByConversation.set(message.conversationId, []);
    }
    messagesByConversation.get(message.conversationId).push(message);
  }

  const leads = state.leads
    .filter((lead) => lead.accountId === accountId)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .map((lead) => {
      const contact = contactsById.get(lead.contactId);
      const conversation = conversationsByLead.get(lead.id);
      return {
        ...lead,
        contact,
        conversation,
        messages: conversation ? messagesByConversation.get(conversation.id) || [] : [],
        bookings: state.bookings.filter((booking) => booking.leadId === lead.id),
        calls: state.calls.filter((call) => call.leadId === lead.id)
      };
    });

  return {
    report,
    accounts: state.accounts.filter((account) => account.id === accountId),
    locations: state.locations.filter((location) => location.accountId === accountId),
    leads,
    recentAuditEvents: state.auditEvents
      .filter((event) => !event.accountId || event.accountId === accountId)
      .slice(-20)
      .reverse()
  };
}
