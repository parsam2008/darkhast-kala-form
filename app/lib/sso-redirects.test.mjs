import assert from "node:assert/strict";
import test from "node:test";
import { getSsoRedirectUris } from "./sso-redirects.mjs";

test("development SSO redirects use the configured app origin", () => {
  assert.deepEqual(
    getSsoRedirectUris(
      false,
      "http://192.168.13.43:3000/api/auth/sso/callback",
      "http://192.168.13.43:3000/",
    ),
    {
      redirectUri: "http://192.168.13.43:3000/api/auth/sso/callback",
      postLogoutRedirectUri: "http://192.168.13.43:3000/",
    },
  );
});

test("production SSO redirects preserve their configured origins", () => {
  assert.deepEqual(
    getSsoRedirectUris(
      true,
      "https://app.example/api/auth/sso/callback",
      "https://app.example/logout",
    ),
    {
      redirectUri: "https://app.example/api/auth/sso/callback",
      postLogoutRedirectUri: "https://app.example/logout",
    },
  );
});
