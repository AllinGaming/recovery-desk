import http from "node:http";
import { JsonStore } from "./db.js";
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
import { createSmsProvider } from "./providers.js";

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";
const store = new JsonStore();
const smsProvider = createSmsProvider();

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(`${JSON.stringify(payload, null, 2)}\n`);
}

function sendHtml(response, html) {
  response.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(html);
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
    return {};
  }

  const contentType = request.headers["content-type"] || "";
  if (contentType.includes("application/json")) {
    return JSON.parse(raw);
  }

  if (contentType.includes("application/x-www-form-urlencoded")) {
    return Object.fromEntries(new URLSearchParams(raw));
  }

  try {
    return JSON.parse(raw);
  } catch {
    return Object.fromEntries(new URLSearchParams(raw));
  }
}

async function route(request, response) {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  const method = request.method || "GET";

  if (method === "GET" && url.pathname === "/") {
    sendHtml(response, renderDashboard());
    return;
  }

  if (method === "GET" && url.pathname === "/api/state") {
    const state = await store.read();
    sendJson(response, 200, buildDashboardView(state));
    return;
  }

  if (method === "GET" && url.pathname === "/api/leads") {
    const state = await store.read();
    sendJson(response, 200, { ok: true, leads: buildDashboardView(state).leads });
    return;
  }

  if (method === "GET" && url.pathname === "/api/reports/weekly") {
    const state = await store.read();
    sendJson(response, 200, { ok: true, report: createWeeklyReport(state) });
    return;
  }

  if (method === "POST" && url.pathname === "/api/twilio/call") {
    const body = await readBody(request);
    const result = await store.update((state) => handleInboundCall(state, body, { smsProvider }));
    sendJson(response, result.ok ? 200 : 400, result);
    return;
  }

  if (method === "POST" && url.pathname === "/api/twilio/sms") {
    const body = await readBody(request);
    const result = await store.update((state) => handleInboundSms(state, body));
    sendJson(response, result.ok ? 200 : 400, result);
    return;
  }

  if (method === "POST" && url.pathname === "/api/demo/reset") {
    const state = await store.reset();
    sendJson(response, 200, { ok: true, state: buildDashboardView(state) });
    return;
  }

  if (method === "POST" && url.pathname === "/api/demo/missed-call") {
    const body = await readBody(request);
    const state = await store.read();
    const location = state.locations[0];
    const result = await store.update((current) => handleInboundCall(current, {
      provider: "demo",
      from: body.from || "+15555551212",
      to: location.phone,
      status: "no-answer"
    }, { smsProvider }));
    sendJson(response, result.ok ? 200 : 400, result);
    return;
  }

  if (method === "POST" && url.pathname === "/api/demo/sms") {
    const body = await readBody(request);
    const state = await store.read();
    const location = state.locations[0];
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
    const body = await readBody(request);
    const result = await store.update((state) => markLeadBooked(state, bookingMatch[1], body));
    sendJson(response, result.ok ? 200 : 404, result);
    return;
  }

  const statusMatch = url.pathname.match(/^\/api\/leads\/([^/]+)\/status$/);
  if (method === "POST" && statusMatch) {
    const body = await readBody(request);
    const result = await store.update((state) => markLeadStatus(state, statusMatch[1], body.status, { note: body.note || "" }));
    sendJson(response, result.ok ? 200 : 404, result);
    return;
  }

  const noteMatch = url.pathname.match(/^\/api\/leads\/([^/]+)\/notes$/);
  if (method === "POST" && noteMatch) {
    const body = await readBody(request);
    const result = await store.update((state) => addInternalNote(state, noteMatch[1], body.body || ""));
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

server.listen(PORT, HOST, () => {
  console.log(`Revenue Recovery Desk running at http://${HOST}:${PORT}`);
  console.log(`SMS provider: ${smsProvider.name}`);
});
