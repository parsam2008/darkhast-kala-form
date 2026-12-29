import assert from "node:assert/strict";
import test from "node:test";
import { createLoginHandler } from "../../../lib/auth-login-handler.js";
import { isSameOriginRequest } from "../../../lib/auth-api-utils.js";
import { KeycloakAuthError } from "../../../lib/keycloak-auth.js";

const user = { id: "507f1f77bcf86cd799439011", username: "user" };

test("accepts normalized loopback URLs only for the actual host, scheme and port", () => {
  const check = (origin, host = "127.0.0.1:3000") =>
    isSameOriginRequest(new Request("http://localhost:3000/api/auth/login", {
      headers: { origin, host },
    }));
  assert.equal(check("http://127.0.0.1:3000"), true);
  assert.equal(check("http://localhost:3000"), false);
  assert.equal(check("https://127.0.0.1:3000"), false);
  assert.equal(check("http://127.0.0.1:3001", "127.0.0.1:3001"), false);
  assert.equal(check("http://other.example:3000", "other.example:3000"), false);
});

const createResponse = (body, init) => ({
  body,
  status: init.status,
  headers: new Headers(init.headers),
  cookies: {
    values: [],
    set(name, value, options) {
      this.values.push({ name, value, options });
    },
  },
  async json() {
    return this.body;
  },
});

const createLimiter = () => ({
  async reserveLoginAttempt() {
    return { allowed: true, reservation: { key: "test-key", windowStartedAt: 1 } };
  },
  async completeLoginAttempt() {},
});

const request = (body, origin = "https://app.example") =>
  new Request("https://app.example/api/auth/login", {
    method: "POST",
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

test("returns a generic invalid-credentials response without an app session", async () => {
  const handler = createLoginHandler({
    limiter: createLimiter(),
    connectDatabase: async () => {},
    responseFactory: createResponse,
    authenticate: async () => {
      throw new KeycloakAuthError("invalid_credentials");
    },
  });
  const response = await handler(
    request({ loginId: "user", password: "wrong" }),
  );

  assert.equal(response.status, 401);
  assert.equal(response.headers.get("set-cookie"), null);
  assert.deepEqual(await response.json(), {
    message: "نام کاربری یا گذرواژه نادرست است.",
  });
});

test("sets only the app session after verified authentication", async () => {
  const limiter = createLimiter();
  const handler = createLoginHandler({
    limiter,
    connectDatabase: async () => {},
    responseFactory: createResponse,
    authenticate: async () => user,
    createToken: () => "signed-session-token",
  });
  const response = await handler(
    request({ loginId: "user", password: "secret" }),
  );

  assert.equal(response.status, 200);
  assert.deepEqual(response.cookies.values, [{
    name: "darkhast_session",
    value: "signed-session-token",
    options: { httpOnly: true, secure: false, sameSite: "lax", path: "/" },
  }]);
  assert.deepEqual(await response.json(), { user: { username: "user" } });
});

test("rejects cross-origin requests before rate limiting or authentication", async () => {
  let called = false;
  const limiter = {
    ...createLimiter(),
    async reserveLoginAttempt() {
      called = true;
      return { allowed: true, reservation: {} };
    },
  };
  const handler = createLoginHandler({
    limiter,
    connectDatabase: async () => {},
    responseFactory: createResponse,
    authenticate: async () => {
      called = true;
      return user;
    },
  });
  const response = await handler(
    request({ loginId: "user", password: "secret" }, "https://attacker.example"),
  );

  assert.equal(response.status, 403);
  assert.equal(response.headers.get("set-cookie"), null);
  assert.equal(called, false);
});

test("does not issue a session when local user synchronization fails", async () => {
  const handler = createLoginHandler({
    limiter: createLimiter(),
    connectDatabase: async () => {},
    responseFactory: createResponse,
    authenticate: async () => {
      throw new Error("sync failure");
    },
  });

  test("explains Direct Grant client configuration failures without exposing provider details", async () => {
    const handler = createLoginHandler({
      limiter: createLimiter(),
      connectDatabase: async () => {},
      responseFactory: createResponse,
      authenticate: async () => {
        throw new KeycloakAuthError("configuration_error");
      },
    });
    const response = await handler(
      request({ loginId: "user", password: "secret" }),
    );

    assert.equal(response.status, 503);
    assert.equal(response.cookies.values.length, 0);
    assert.deepEqual(await response.json(), {
      message: "تنظیمات ورود مستقیم Keycloak کامل نیست؛ فعال‌بودن Direct Access Grants و تنظیمات کلاینت باید بررسی شود.",
    });
  });
  const response = await handler(
    request({ loginId: "user", password: "secret" }),
  );

  assert.equal(response.status, 503);
  assert.equal(response.headers.get("set-cookie"), null);
});
