import assert from "node:assert/strict";
import test from "node:test";
import {
  authenticateWithKeycloak,
  KeycloakAuthError,
} from "./keycloak-auth.js";

const config = {
  issuer: "https://keycloak.example/realms/test",
  clientId: "darkhast",
  clientSecret: "client-secret",
};

const jsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

test("authenticates with Direct Grant and returns only verified userinfo", async () => {
  const calls = [];
  const result = await authenticateWithKeycloak(
    { loginId: "user@example.com", password: "secret" },
    config,
    async (url, options) => {
      calls.push({ url: String(url), options });
      return calls.length === 1
        ? jsonResponse({ access_token: "provider-token" })
        : jsonResponse({ sub: "subject-1", preferred_username: "user" });
    },
  );

  assert.deepEqual(result, { sub: "subject-1", preferred_username: "user" });
  assert.equal(JSON.stringify(result).includes("provider-token"), false);
  assert.match(calls[0].url, /protocol\/openid-connect\/token$/);
  assert.equal(calls[0].options.cache, "no-store");
  assert.equal(calls[0].options.body.get("grant_type"), "password");
  assert.equal(calls[0].options.body.get("username"), "user@example.com");
  assert.equal(calls[1].options.headers.Authorization, "Bearer provider-token");
  assert.equal(calls[1].options.cache, "no-store");
});

test("maps invalid credentials to a generic authentication error", async () => {
  await assert.rejects(
    authenticateWithKeycloak(
      { loginId: "user", password: "wrong" },
      config,
      async () => jsonResponse({ error: "invalid_grant" }, 400),
    ),
    (error) =>
      error instanceof KeycloakAuthError &&
      error.code === "invalid_credentials",
  );
});

test("maps disabled Direct Grant and invalid client configuration to safe failures", async () => {
  for (const errorCode of ["invalid_client", "unauthorized_client", "unsupported_grant_type"]) {
    await assert.rejects(
      authenticateWithKeycloak(
        { loginId: "user", password: "secret" },
        config,
        async () => jsonResponse({ error: errorCode, error_description: "private detail" }, 400),
      ),
      (error) =>
        error instanceof KeycloakAuthError &&
        error.code === "configuration_error" &&
        !error.message.includes("private detail"),
    );
  }
});

test("rejects malformed token and userinfo payloads without exposing provider bodies", async () => {
  await assert.rejects(
    authenticateWithKeycloak(
      { loginId: "user", password: "secret" },
      config,
      async () => jsonResponse({ access_token: 4 }),
    ),
    (error) => error instanceof KeycloakAuthError && error.code === "provider_error",
  );

  let callCount = 0;
  await assert.rejects(
    authenticateWithKeycloak(
      { loginId: "user", password: "secret" },
      config,
      async () => {
        callCount += 1;
        return callCount === 1
          ? jsonResponse({ access_token: "token" })
          : jsonResponse({ error_description: "sensitive provider detail" }, 401);
      },
    ),
    (error) =>
      error instanceof KeycloakAuthError &&
      error.code === "provider_error" &&
      !error.message.includes("sensitive provider detail"),
  );
});

test("converts provider timeouts into an explicit unavailable error", async () => {
  await assert.rejects(
    authenticateWithKeycloak(
      { loginId: "user", password: "secret" },
      config,
      async () => {
        throw new DOMException("timed out", "TimeoutError");
      },
    ),
    (error) => error instanceof KeycloakAuthError && error.code === "unavailable",
  );
});
