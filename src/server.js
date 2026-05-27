import http from "node:http";
import { ensureAuthState, getCurrentUser, getSessionToken, loginUser, logoutUser, makeExpiredSessionCookie, makeSessionCookie, renderLoginPage } from "./auth.js";
import { createInitialState, JsonStore } from "./db.js";
import {
  addInternalNote,
  buildDashboardView,
  createWeeklyReport,
  handleInboundCall,
  handleInboundSms,
  markLeadBooked,
  markLeadStatus
} from "./domain.js";
import { renderDashboard } from "./dashboard.js";
import { createQueuedSmsProvider, processDueJobs } from "./jobs.js";
import { createSmsProvider } from "./providers.js";
import { validateTwilioRequest } from "./twilio.js";

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";
const store = new JsonStore();
const smsProvider = createSmsProvider();

function sendJson(response, statusCode, payload, headers = {}) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers
  });
  response.end(`${JSON.stringify(payload, null, 2)}\n`);
}

function sendHtml(response, html, statusCode = 200, headers = {}) {
  response.writeHead(statusCode, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers
  });
  response.end(html);
}

function sendXml(response, xml, statusCode = 200) {
  response.writeHead(statusCode, {
    "Content-Type": "text/xml; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(xml);
}

function redirect(response, location, headers = {}) {
  response.writeHead(303, {
    Location: location,
    "Cache-Control": "no-store",
    ...headers
  });
  response.end();
}

function notFound(response) {
  sendJson(response, 404, { ok: false, reason: "not_found" });
}

async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) {
    return { raw, body: {} };
  }

  const contentType = request.headers["content-type"] || "";
  if (contentType.includes("application/json")) {
    return { raw, body: JSON.parse(raw) };
  }

  if (contentType.includes("application/x-www-form-urlencoded")) {
    return { raw, body: Object.fromEntries(new URLSearchParams(raw)) };
  }

  try {
    return { raw, body: JSON.parse(raw) };
  } catch {
    return { raw, body: Object.fromEntries(new URLSearchParams(raw)) };
  }
}

function unauthorized(request, response) {
  const acceptsHtml = String(request.headers.accept || "").includes("text/html");
  if (acceptsHtml) {
    redirect(response, "/login");
    return;
  }

  sendJson(response, 401, { ok: false, reason: "unauthorized" });
}

async function requireUser(request, response) {
  const state = await store.read();
  const user = getCurrentUser(state, request);
  if (!user) {
    unauthorized(request, response);
    return null;
  }

  return { state, user };
}

function leadBelongsToAccount(state, leadId, accountId) {
  return state.leads.some((lead) => lead.id === leadId && lead.accountId === accountId);
}

function updateSettingsForAccount(state, accountId, body) {
  const account = state.accounts.find((item) => item.id === accountId);
  const location = state.locations.find((item) => item.accountId === accountId);
  if (!account || !location) {
    return { ok: false, reason: "account_not_found" };
  }

  const timestamp = new Date().toISOString();
  if (typeof body.accountName === "string") {
    account.name = body.accountName.trim() || account.name;
  }

  if (typeof body.averageJobValue !== "undefined") {
    const value = Number(body.averageJobValue);
    if (Number.isFinite(value) && value >= 0) {
      account.averageJobValue = value;
    }
  }

  if (typeof body.locationName === "string") {
    location.name = body.locationName.trim() || location.name;
  }

  if (typeof body.phone === "string") {
    location.phone = body.phone.trim() || location.phone;
  }

  if (typeof body.escalationPhone === "string") {
    location.escalationPhone = body.escalationPhone.trim();
  }

  if (Array.isArray(body.serviceAreaPostalCodes)) {
    location.serviceAreaPostalCodes = body.serviceAreaPostalCodes.map(String).map((item) => item.trim()).filter(Boolean);
  }

  if (Array.isArray(body.servicesOffered)) {
    location.servicesOffered = body.servicesOffered.map(String).map((item) => item.trim()).filter(Boolean);
  }

  if (body.quietHours && typeof body.quietHours === "object") {
    location.quietHours = {
      enabled: Boolean(body.quietHours.enabled),
      start: String(body.quietHours.start || location.quietHours?.start || "21:00"),
      end: String(body.quietHours.end || location.quietHours?.end || "07:00")
    };
  }

  if (typeof body.missedCallSms === "string") {
    location.templates = {
      ...location.templates,
      missedCallSms: body.missedCallSms.trim() || location.templates?.missedCallSms
    };
  }

  account.updatedAt = timestamp;
  location.updatedAt = timestamp;
  return { ok: true, account, location };
}

function twiml(message = "") {
  if (!message) {
    return "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Response></Response>";
  }

  return `<?xml version="1.0" encoding="UTF-8"?><Response><Say>${escapeXml(message)}</Say><Hangup /></Response>`;
}

function escapeXml(value) {
  return String(value).replace(/[<>&'"]/g, (char) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "'": "&apos;",
    '"': "&quot;"
  }[char]));
}

async function route(request, response) {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  const method = request.method || "GET";

  if (method === "GET" && url.pathname === "/login") {
    const state = await store.read();
    const user = getCurrentUser(state, request);
    if (user) {
      redirect(response, "/");
      return;
    }

    sendHtml(response, renderLoginPage());
    return;
  }

  if (method === "POST" && url.pathname === "/login") {
    const { body } = await readBody(request);
    const result = await store.update((state) => {
      ensureAuthState(state);
      return loginUser(state, body);
    });

    if (!result.ok) {
      sendHtml(response, renderLoginPage({ error: "Invalid email or password." }), 401);
      return;
    }

    redirect(response, "/", {
      "Set-Cookie": makeSessionCookie(result.token)
    });
    return;
  }

  if (method === "POST" && url.pathname === "/logout") {
    const token = getSessionToken(request);
    await store.update((state) => logoutUser(state, token));
    redirect(response, "/login", {
      "Set-Cookie": makeExpiredSessionCookie()
    });
    return;
  }

  if (method === "GET" && url.pathname === "/") {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    sendHtml(response, renderDashboard());
    return;
  }

  if (method === "GET" && url.pathname === "/api/state") {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    sendJson(response, 200, buildDashboardView(session.state, session.user.accountId));
    return;
  }

  if (method === "GET" && url.pathname === "/api/leads") {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    sendJson(response, 200, { ok: true, leads: buildDashboardView(session.state, session.user.accountId).leads });
    return;
  }

  if (method === "GET" && url.pathname === "/api/reports/weekly") {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    sendJson(response, 200, { ok: true, report: createWeeklyReport(session.state, session.user.accountId) });
    return;
  }

  if (method === "GET" && url.pathname === "/api/settings") {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    sendJson(response, 200, {
      ok: true,
      account: session.state.accounts.find((item) => item.id === session.user.accountId),
      location: session.state.locations.find((item) => item.accountId === session.user.accountId)
    });
    return;
  }

  if (method === "PATCH" && url.pathname === "/api/settings") {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    const { body } = await readBody(request);
    const result = await store.update((state) => updateSettingsForAccount(state, session.user.accountId, body));
    sendJson(response, result.ok ? 200 : 404, result);
    return;
  }

  if (method === "GET" && url.pathname === "/api/jobs") {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    sendJson(response, 200, {
      ok: true,
      jobs: (session.state.jobs || []).slice(-50).reverse()
    });
    return;
  }

  if (method === "POST" && url.pathname === "/api/jobs/run") {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    const results = await runJobsOnce();
    sendJson(response, 200, { ok: true, results });
    return;
  }

  if (method === "POST" && url.pathname === "/api/twilio/call") {
    const { body } = await readBody(request);
    const signature = validateTwilioRequest(request, body);
    if (!signature.ok) {
      sendJson(response, 403, signature);
      return;
    }

    await store.update((state) => handleInboundCall(state, body, {
      smsProvider: createQueuedSmsProvider(state)
    }));
    sendXml(response, twiml("Thanks for calling. We received your request and will follow up by text."));
    runJobsOnce().catch((error) => console.error("Job run failed:", error.message));
    return;
  }

  if (method === "POST" && url.pathname === "/api/twilio/sms") {
    const { body } = await readBody(request);
    const signature = validateTwilioRequest(request, body);
    if (!signature.ok) {
      sendJson(response, 403, signature);
      return;
    }

    await store.update((state) => handleInboundSms(state, body));
    sendXml(response, twiml());
    return;
  }

  if (method === "POST" && url.pathname === "/api/demo/reset") {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    const view = await store.update((state) => {
      const users = state.users || [];
      const sessions = state.sessions || [];
      Object.assign(state, createInitialState());
      state.users = users;
      state.sessions = sessions;
      ensureAuthState(state);
      return buildDashboardView(state, session.user.accountId);
    });
    sendJson(response, 200, { ok: true, state: view });
    return;
  }

  if (method === "POST" && url.pathname === "/api/demo/missed-call") {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    const { body } = await readBody(request);
    const location = session.state.locations.find((item) => item.accountId === session.user.accountId);
    const result = await store.update((current) => handleInboundCall(current, {
      provider: "demo",
      from: body.from || "+15555551212",
      to: location.phone,
      status: "no-answer"
    }, { smsProvider: createQueuedSmsProvider(current) }));
    runJobsOnce().catch((error) => console.error("Job run failed:", error.message));
    sendJson(response, result.ok ? 200 : 400, result);
    return;
  }

  if (method === "POST" && url.pathname === "/api/demo/sms") {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    const { body } = await readBody(request);
    const location = session.state.locations.find((item) => item.accountId === session.user.accountId);
    const result = await store.update((current) => handleInboundSms(current, {
      provider: "demo",
      from: body.from || "+15555551212",
      to: location.phone,
      body: body.body || "My AC is not cooling today at 123 Main St 10001"
    }));
    sendJson(response, result.ok ? 200 : 400, result);
    return;
  }

  const bookingMatch = url.pathname.match(/^\/api\/leads\/([^/]+)\/bookings$/);
  if (method === "POST" && bookingMatch) {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    const { body } = await readBody(request);
    const result = await store.update((state) => {
      if (!leadBelongsToAccount(state, bookingMatch[1], session.user.accountId)) {
        return { ok: false, reason: "lead_not_found" };
      }

      return markLeadBooked(state, bookingMatch[1], body);
    });
    sendJson(response, result.ok ? 200 : 404, result);
    return;
  }

  const statusMatch = url.pathname.match(/^\/api\/leads\/([^/]+)\/status$/);
  if (method === "POST" && statusMatch) {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    const { body } = await readBody(request);
    const result = await store.update((state) => {
      if (!leadBelongsToAccount(state, statusMatch[1], session.user.accountId)) {
        return { ok: false, reason: "lead_not_found" };
      }

      return markLeadStatus(state, statusMatch[1], body.status, { note: body.note || "" });
    });
    sendJson(response, result.ok ? 200 : 404, result);
    return;
  }

  const noteMatch = url.pathname.match(/^\/api\/leads\/([^/]+)\/notes$/);
  if (method === "POST" && noteMatch) {
    const session = await requireUser(request, response);
    if (!session) {
      return;
    }

    const { body } = await readBody(request);
    const result = await store.update((state) => {
      if (!leadBelongsToAccount(state, noteMatch[1], session.user.accountId)) {
        return { ok: false, reason: "lead_not_found" };
      }

      return addInternalNote(state, noteMatch[1], body.body || "");
    });
    sendJson(response, result.ok ? 200 : 404, result);
    return;
  }

  notFound(response);
}

const server = http.createServer((request, response) => {
  route(request, response).catch((error) => {
    sendJson(response, 500, {
      ok: false,
      reason: "server_error",
      error: error.message
    });
  });
});

async function runJobsOnce() {
  return store.update((state) => processDueJobs(state, { smsProvider }));
}

const workerInterval = Number(process.env.WORKER_INTERVAL_MS || 5000);
const workerTimer = setInterval(() => {
  runJobsOnce().catch((error) => console.error("Job run failed:", error.message));
}, workerInterval);
workerTimer.unref();

server.listen(PORT, HOST, () => {
  console.log(`Revenue Recovery Desk running at http://${HOST}:${PORT}`);
  console.log(`SMS provider: ${smsProvider.name}`);
  console.log(`Worker interval: ${workerInterval}ms`);
});
