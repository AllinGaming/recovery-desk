import assert from "node:assert/strict";
import test from "node:test";
import { createInitialState } from "../src/db.js";
import { ensureAuthState, getCurrentUser, hashPassword, loginUser, verifyPassword } from "../src/auth.js";

test("password hashes verify only the original password", () => {
  const hash = hashPassword("correct horse battery staple", "testsalt");

  assert.equal(verifyPassword("correct horse battery staple", hash), true);
  assert.equal(verifyPassword("wrong", hash), false);
});

test("login creates a scoped session", () => {
  const state = createInitialState(new Date("2026-05-27T12:00:00Z"));
  ensureAuthState(state, new Date("2026-05-27T12:00:00Z"));
  state.users[0].passwordHash = hashPassword("secret", "testsalt2");

  const login = loginUser(state, {
    email: state.users[0].email,
    password: "secret"
  }, new Date("2026-05-27T12:00:00Z"));

  assert.equal(login.ok, true);
  assert.equal(state.sessions.length, 1);

  const request = {
    headers: {
      cookie: `rrd_session=${login.token}`
    }
  };
  const user = getCurrentUser(state, request, new Date("2026-05-27T12:01:00Z"));

  assert.equal(user.email, state.users[0].email);
  assert.equal(user.accountId, "acct_demo");
});
