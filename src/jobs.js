import { addAuditEvent, createId } from "./domain.js";

const DEFAULT_MAX_ATTEMPTS = 3;

export function enqueueJob(state, type, payload, { now = new Date(), runAt = now } = {}) {
  if (!Array.isArray(state.jobs)) {
    state.jobs = [];
  }

  const timestamp = now.toISOString();
  const job = {
    id: createId("job"),
    type,
    status: "queued",
    payload,
    attempts: 0,
    maxAttempts: DEFAULT_MAX_ATTEMPTS,
    lastError: "",
    runAt: runAt.toISOString(),
    createdAt: timestamp,
    updatedAt: timestamp,
    completedAt: ""
  };
  state.jobs.push(job);
  return job;
}

export function createQueuedSmsProvider(state, now = new Date()) {
  return {
    name: "queued",
    async sendSms(payload) {
      const job = enqueueJob(state, "send_sms", payload, { now });
      return {
        provider: "queued",
        providerMessageId: job.id,
        status: "queued",
        to: payload.to,
        from: payload.from,
        body: payload.body
      };
    }
  };
}

export async function processDueJobs(state, handlers, { now = new Date(), limit = 20 } = {}) {
  if (!Array.isArray(state.jobs)) {
    state.jobs = [];
  }

  const due = state.jobs
    .filter((job) => ["queued", "retry"].includes(job.status))
    .filter((job) => new Date(job.runAt).getTime() <= now.getTime())
    .sort((a, b) => new Date(a.runAt).getTime() - new Date(b.runAt).getTime())
    .slice(0, limit);

  const results = [];
  for (const job of due) {
    results.push(await processJob(state, job, handlers, now));
  }

  return results;
}

async function processJob(state, job, handlers, now) {
  const timestamp = now.toISOString();
  job.status = "running";
  job.attempts += 1;
  job.updatedAt = timestamp;

  try {
    if (job.type === "send_sms") {
      await processSmsJob(state, job, handlers, now);
    } else {
      throw new Error(`No handler for job type ${job.type}`);
    }

    job.status = "completed";
    job.lastError = "";
    job.completedAt = timestamp;
    job.updatedAt = timestamp;
    return { ok: true, jobId: job.id, type: job.type };
  } catch (error) {
    job.lastError = error.message;
    job.updatedAt = timestamp;

    if (job.attempts >= job.maxAttempts) {
      job.status = "failed";
    } else {
      job.status = "retry";
      const delayMs = Math.pow(2, job.attempts - 1) * 60 * 1000;
      job.runAt = new Date(now.getTime() + delayMs).toISOString();
    }

    addAuditEvent(state, {
      accountId: job.payload.accountId || "",
      entityType: "job",
      entityId: job.id,
      action: "job_failed",
      after: {
        type: job.type,
        attempts: job.attempts,
        status: job.status,
        error: error.message
      },
      createdAt: timestamp
    });
    return { ok: false, jobId: job.id, type: job.type, reason: error.message, status: job.status };
  }
}

async function processSmsJob(state, job, handlers, now) {
  const smsProvider = handlers.smsProvider;
  if (!smsProvider) {
    throw new Error("SMS provider handler is not configured.");
  }

  const sent = await smsProvider.sendSms(job.payload);
  const message = state.messages.find((item) => item.providerMessageId === job.id);
  if (message) {
    message.provider = sent.provider;
    message.providerMessageId = sent.providerMessageId;
    message.deliveryStatus = sent.status || "sent";
    message.error = "";
  }

  addAuditEvent(state, {
    accountId: job.payload.accountId || "",
    entityType: "job",
    entityId: job.id,
    action: "job_completed",
    after: {
      type: job.type,
      provider: sent.provider,
      providerMessageId: sent.providerMessageId
    },
    createdAt: now.toISOString()
  });
}
