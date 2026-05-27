import assert from "node:assert/strict";
import test from "node:test";
import { createInitialState } from "../src/db.js";
import {
  buildDashboardView,
  canSendMissedCallSms,
  handleInboundCall,
  handleInboundSms,
  markLeadBooked
} from "../src/domain.js";
import { SimulatedSmsProvider } from "../src/providers.js";

function demoCall(from = "+15555551212") {
  return {
    provider: "test",
    from,
    to: "+15555550100",
    status: "no-answer"
  };
}

function demoSms(body, from = "+15555551212") {
  return {
    provider: "test",
    from,
    to: "+15555550100",
    body
  };
}

test("missed call creates lead and sends approved SMS", async () => {
  const state = createInitialState(new Date("2026-05-27T12:00:00Z"));
  const result = await handleInboundCall(state, demoCall(), {
    smsProvider: new SimulatedSmsProvider(),
    now: new Date("2026-05-27T12:00:00Z")
  });

  assert.equal(result.ok, true);
  assert.equal(result.smsSent, true);
  assert.equal(state.leads.length, 1);
  assert.equal(state.leads[0].status, "contacted");
  assert.equal(state.messages.length, 1);
  assert.equal(state.messages[0].direction, "outbound");
});

test("duplicate missed call attaches to active lead and suppresses repeated immediate SMS", async () => {
  const state = createInitialState(new Date("2026-05-27T12:00:00Z"));
  const smsProvider = new SimulatedSmsProvider();

  await handleInboundCall(state, demoCall(), {
    smsProvider,
    now: new Date("2026-05-27T12:00:00Z")
  });

  const duplicate = await handleInboundCall(state, demoCall(), {
    smsProvider,
    now: new Date("2026-05-27T12:02:00Z")
  });

  assert.equal(duplicate.ok, true);
  assert.equal(duplicate.smsSent, false);
  assert.equal(duplicate.reason, "recent_outbound_suppressed");
  assert.equal(state.leads.length, 1);
  assert.equal(state.calls.length, 2);
  assert.equal(state.messages.filter((message) => message.direction === "outbound").length, 1);
});

test("STOP opts contact out and future missed-call SMS is suppressed", async () => {
  const state = createInitialState(new Date("2026-05-27T12:00:00Z"));
  const smsProvider = new SimulatedSmsProvider();

  await handleInboundCall(state, demoCall(), {
    smsProvider,
    now: new Date("2026-05-27T12:00:00Z")
  });
  const stop = handleInboundSms(state, demoSms("stop"), {
    now: new Date("2026-05-27T12:03:00Z")
  });

  assert.equal(stop.optedOut, true);
  assert.equal(state.contacts[0].smsOptOut, true);

  state.leads[0].status = "closed";
  const next = await handleInboundCall(state, demoCall(), {
    smsProvider,
    now: new Date("2026-05-28T12:00:00Z")
  });

  assert.equal(next.smsSent, false);
  assert.equal(next.reason, "contact_sms_opted_out");
});

test("quiet hours suppress outbound SMS", async () => {
  const state = createInitialState(new Date("2026-05-27T12:00:00Z"));
  state.locations[0].quietHours.enabled = true;
  state.locations[0].quietHours.start = "21:00";
  state.locations[0].quietHours.end = "07:00";
  state.locations[0].timezone = "UTC";

  const result = await handleInboundCall(state, demoCall(), {
    smsProvider: new SimulatedSmsProvider(),
    now: new Date("2026-05-27T22:00:00Z")
  });

  assert.equal(result.smsSent, false);
  assert.equal(result.reason, "quiet_hours");
  assert.equal(state.messages.length, 0);
});

test("inbound customer reply extracts lead fields and escalates pricing questions", async () => {
  const state = createInitialState(new Date("2026-05-27T12:00:00Z"));
  await handleInboundCall(state, demoCall(), {
    smsProvider: new SimulatedSmsProvider(),
    now: new Date("2026-05-27T12:00:00Z")
  });

  const result = handleInboundSms(state, demoSms("How much does AC repair cost today at 123 Main St 10001?"), {
    now: new Date("2026-05-27T12:05:00Z")
  });

  assert.equal(result.ok, true);
  assert.equal(result.escalation.reason, "pricing_question");
  assert.equal(state.leads[0].status, "needs_human");
  assert.equal(state.leads[0].serviceType, "hvac_repair");
  assert.equal(state.contacts[0].postalCode, "10001");
});

test("manual booking creates booking and recovery event", async () => {
  const state = createInitialState(new Date("2026-05-27T12:00:00Z"));
  await handleInboundCall(state, demoCall(), {
    smsProvider: new SimulatedSmsProvider(),
    now: new Date("2026-05-27T12:00:00Z")
  });

  const result = markLeadBooked(state, state.leads[0].id, {
    estimatedValue: 725,
    startTime: "2026-05-28T13:00:00Z",
    now: new Date("2026-05-27T12:10:00Z")
  });

  assert.equal(result.ok, true);
  assert.equal(state.leads[0].status, "booked");
  assert.equal(state.bookings.length, 1);
  assert.equal(state.recoveryEvents.length, 1);
  assert.equal(state.recoveryEvents[0].valueEstimate, 725);
});

test("sms eligibility fails closed when account is paused", () => {
  const state = createInitialState(new Date("2026-05-27T12:00:00Z"));
  const account = state.accounts[0];
  const location = state.locations[0];
  account.automationPaused = true;
  const contact = {
    id: "contact_test",
    accountId: account.id,
    phone: "+15555551212",
    smsOptOut: false,
    doNotContact: false
  };
  const lead = {
    id: "lead_test",
    automationPaused: false
  };

  const eligibility = canSendMissedCallSms(state, {
    account,
    location,
    contact,
    lead,
    now: new Date("2026-05-27T12:00:00Z")
  });

  assert.equal(eligibility.allowed, false);
  assert.equal(eligibility.reason, "account_automation_paused");
});

test("dashboard view is scoped to one account", async () => {
  const state = createInitialState(new Date("2026-05-27T12:00:00Z"));
  state.accounts.push({
    ...state.accounts[0],
    id: "acct_other",
    name: "Other Co."
  });
  state.locations.push({
    ...state.locations[0],
    id: "loc_other",
    accountId: "acct_other",
    phone: "+15555550200"
  });

  await handleInboundCall(state, demoCall("+15555551212"), {
    smsProvider: new SimulatedSmsProvider(),
    now: new Date("2026-05-27T12:00:00Z")
  });
  await handleInboundCall(state, {
    provider: "test",
    from: "+15555551313",
    to: "+15555550200",
    status: "no-answer"
  }, {
    smsProvider: new SimulatedSmsProvider(),
    now: new Date("2026-05-27T12:00:00Z")
  });

  const view = buildDashboardView(state, "acct_demo");

  assert.equal(view.accounts.length, 1);
  assert.equal(view.accounts[0].id, "acct_demo");
  assert.equal(view.leads.length, 1);
  assert.equal(view.leads[0].accountId, "acct_demo");
});
