import assert from "node:assert/strict";
import test from "node:test";
import { getSsoDirectGrantConfig } from "./sso.js";

test("validates only the Direct Grant issuer and confidential client credentials", () => {
  const config = getSsoDirectGrantConfig({
    issuer: "https://keycloak.example/realms/darkhast/",
    clientId: "darkhast",
    clientSecret: "client-secret",
  });

  assert.deepEqual(config, {
    issuer: "https://keycloak.example/realms/darkhast",
    clientId: "darkhast",
    clientSecret: "client-secret",
  });
});

test("rejects incomplete Direct Grant configuration", () => {
  assert.throws(() => getSsoDirectGrantConfig({
    issuer: "https://keycloak.example/realms/darkhast",
    clientId: "darkhast",
  }));
});
