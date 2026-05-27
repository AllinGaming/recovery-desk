import crypto from "node:crypto";

const SESSION_COOKIE = "rrd_session";
const PASSWORD_ITERATIONS = 210000;
const PASSWORD_KEY_LENGTH = 32;
const PASSWORD_DIGEST = "sha256";
const DEFAULT_ADMIN_EMAIL = "admin@example.com";
const DEFAULT_ADMIN_PASSWORD = "admin123";

export function ensureAuthState(state, now = new Date()) {
  if (!Array.isArray(state.users)) {
    state.users = [];
  }

  if (!Array.isArray(state.sessions)) {
    state.sessions = [];
  }

  if (!state.users.length) {
    const timestamp = now.toISOString();
    state.users.push({
      id: "user_admin",
      accountId: "acct_demo",
      email: process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL,
      passwordHash: hashPassword(process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD),
      role: "owner",
      status: "active",
      createdAt: timestamp,
      updatedAt: timestamp
    });
  }

  return state;
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(
    String(password),
    salt,
    PASSWORD_ITERATIONS,
    PASSWORD_KEY_LENGTH,
    PASSWORD_DIGEST
  ).toString("hex");

  return `pbkdf2_${PASSWORD_DIGEST}$${PASSWORD_ITERATIONS}$${salt}$${hash}`;
}

export function verifyPassword(password, passwordHash) {
  const [algorithm, iterations, salt, storedHash] = String(passwordHash || "").split("$");
  if (algorithm !== `pbkdf2_${PASSWORD_DIGEST}` || !iterations || !salt || !storedHash) {
    return false;
  }

  const computed = crypto.pbkdf2Sync(
    String(password),
    salt,
    Number(iterations),
    Buffer.from(storedHash, "hex").length,
    PASSWORD_DIGEST
  );
  const stored = Buffer.from(storedHash, "hex");

  return stored.length === computed.length && crypto.timingSafeEqual(stored, computed);
}

export function parseCookies(header = "") {
  return Object.fromEntries(String(header).split(";").map((pair) => {
    const index = pair.indexOf("=");
    if (index === -1) {
      return ["", ""];
    }

    const key = pair.slice(0, index).trim();
    const value = pair.slice(index + 1).trim();
    return [key, decodeURIComponent(value)];
  }).filter(([key]) => key));
}

export function getSessionToken(request) {
  return parseCookies(request.headers.cookie || "")[SESSION_COOKIE] || "";
}

export function getCurrentUser(state, request, now = new Date()) {
  ensureAuthState(state, now);
  const token = getSessionToken(request);
  if (!token) {
    return null;
  }

  const tokenHash = hashToken(token);
  const session = state.sessions.find((item) => item.tokenHash === tokenHash || item.token === token);
  if (!session) {
    return null;
  }

  if (new Date(session.expiresAt).getTime() <= now.getTime()) {
    return null;
  }

  const user = state.users.find((item) => item.id === session.userId && item.status === "active");
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    accountId: user.accountId,
    email: user.email,
    role: user.role,
    sessionToken: token
  };
}

export function loginUser(state, { email, password }, now = new Date()) {
  ensureAuthState(state, now);
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const user = state.users.find((item) => item.email.toLowerCase() === normalizedEmail && item.status === "active");
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { ok: false, reason: "invalid_credentials" };
  }

  const token = crypto.randomBytes(32).toString("hex");
  const timestamp = now.toISOString();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
  state.sessions.push({
    id: `session_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`,
    userId: user.id,
    tokenHash: hashToken(token),
    createdAt: timestamp,
    expiresAt
  });

  return {
    ok: true,
    token,
    user: {
      id: user.id,
      accountId: user.accountId,
      email: user.email,
      role: user.role
    }
  };
}

export function logoutUser(state, token) {
  const tokenHash = hashToken(token);
  const before = state.sessions.length;
  state.sessions = state.sessions.filter((session) => session.tokenHash !== tokenHash && session.token !== token);
  return { ok: true, removed: before - state.sessions.length };
}

export function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

export function makeSessionCookie(token) {
  const secure = process.env.COOKIE_SECURE === "true" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${secure}`;
}

export function makeExpiredSessionCookie() {
  const secure = process.env.COOKIE_SECURE === "true" ? "; Secure" : "";
  return `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;
}

export function renderLoginPage({ error = "" } = {}) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Revenue Recovery Desk Login</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #f6f7f9;
      color: #17202a;
      font: 14px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    main {
      width: min(420px, calc(100vw - 32px));
      padding: 22px;
      border: 1px solid #d7dde5;
      border-radius: 8px;
      background: #fff;
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.08);
    }

    h1 {
      margin: 0 0 4px;
      font-size: 20px;
      letter-spacing: 0;
    }

    p {
      margin: 0 0 18px;
      color: #667085;
    }

    label {
      display: block;
      margin: 12px 0 5px;
      color: #667085;
      font-size: 12px;
      font-weight: 700;
    }

    input,
    button {
      width: 100%;
      min-height: 40px;
      border: 1px solid #d7dde5;
      border-radius: 6px;
      font: inherit;
    }

    input {
      padding: 8px 10px;
    }

    button {
      margin-top: 16px;
      cursor: pointer;
      border-color: #1457d9;
      background: #1457d9;
      color: #fff;
      font-weight: 700;
    }

    .error {
      margin-top: 12px;
      color: #b42318;
    }

    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
  </style>
</head>
<body>
  <main>
    <h1>Revenue Recovery Desk</h1>
    <p>Sign in to manage recovered leads.</p>
    <form method="post" action="/login">
      <label for="email">Email</label>
      <input id="email" name="email" type="email" autocomplete="username" value="${process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL}">
      <label for="password">Password</label>
      <input id="password" name="password" type="password" autocomplete="current-password" placeholder="Development default: ${DEFAULT_ADMIN_PASSWORD}">
      <button type="submit">Sign In</button>
    </form>
    ${error ? `<div class="error">${escapeHtml(error)}</div>` : ""}
  </main>
</body>
</html>`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}
