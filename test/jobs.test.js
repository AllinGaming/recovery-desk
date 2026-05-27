import assert from "node:assert/strict";
import test from "node:test";
import { createInitialState } from "../src/db.js";
import { handleInboundCall } from "../src/domain.js";
import { createQueuedSmsProvider, processDueJobs } from "../src/jobs.js";
import { SimulatedSmsProvider } from "../src/providers.js";

test("queued SMS job is processed and updates message delivery", async () => {
  const state = createInitialState(new Date("2026-05-27T12:00:00Z"));

  const result = await handleInboundCall(state, {
    provider: "test",
    from: "+15555551212",
    to: "+15555550100",
    status: "no-answer"
  }, {
    smsProvider: createQueuedSmsProvider(state, new Date("2026-05-27T12:00:00Z")),
    now: new Date("2026-05-27T12:00:00Z")
  });

  assert.equal(result.ok, true);
  assert.equal(result.smsSent, true);
  assert.equal(state.jobs.length, 1);
  assert.equal(state.jobs[0].status, "queued");
  assert.equal(state.messages[0].deliveryStatus, "queued");

  const processed = await processDueJobs(state, {
    smsProvider: new SimulatedSmsProvider()
  }, {
    now: new Date("2026-05-27T12:00:01Z")
  });

  assert.equal(processed.length, 1);
  assert.equal(processed[0].ok, true);
  assert.equal(state.jobs[0].status, "completed");
  assert.equal(state.messages[0].provider, "simulated");
  assert.equal(state.messages[0].deliveryStatus, "sent");
});
