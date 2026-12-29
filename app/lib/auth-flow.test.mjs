import assert from "node:assert/strict";
import test from "node:test";
import { authenticateUser } from "./auth-flow.js";
import { KeycloakAuthError } from "./keycloak-auth.js";

test("does not synchronize a local user when Keycloak rejects sign-in", async () => {
  let syncCalled = false;
  await assert.rejects(
    authenticateUser(
      { loginId: "user", password: "wrong" },
      {
        authenticate: async () => {
          throw new KeycloakAuthError("invalid_credentials");
        },
        syncUser: async () => {
          syncCalled = true;
        },
      },
    ),
    (error) => error.code === "invalid_credentials",
  );
  assert.equal(syncCalled, false);
});

test("does not create a local identity for provider-rejected account states", async () => {
  for (const state of ["disabled", "locked", "required-action", "unsupported-mfa"]) {
    let syncCalled = false;
    await assert.rejects(
      authenticateUser(
        { loginId: "user", password: "secret" },
        {
          authenticate: async () => {
            throw new KeycloakAuthError(
              state === "unsupported-mfa" ? "provider_error" : "invalid_credentials",
            );
          },
          syncUser: async () => {
            syncCalled = true;
          },
        },
      ),
      KeycloakAuthError,
      state,
    );
    assert.equal(syncCalled, false, state);
  }
});

test("returns a local user only after a verified subject has been synchronized", async () => {
  const localUser = { id: "507f1f77bcf86cd799439011", username: "user" };
  const result = await authenticateUser(
    { loginId: "user", password: "secret" },
    {
      authenticate: async () => ({ sub: "verified-subject" }),
      syncUser: async (userinfo) => {
        assert.equal(userinfo.sub, "verified-subject");
        return localUser;
      },
    },
  );
  assert.equal(result, localUser);
});

test("does not return a local user if subject synchronization fails", async () => {
  await assert.rejects(
    authenticateUser(
      { loginId: "user", password: "secret" },
      {
        authenticate: async () => ({ sub: "verified-subject" }),
        syncUser: async () => {
          throw new Error("database failure");
        },
      },
    ),
    /database failure/,
  );
});
