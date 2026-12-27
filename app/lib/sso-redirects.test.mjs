import assert from "node:assert/strict";
import test from "node:test";
import { getSsoRedirectUris } from "./sso-redirects.mjs";

test("development SSO redirects use localhost instead of forwarded origins", () => {
  assert.deepEqual(
    getSsoRedirectUris(
      false,
      "https://forwarded.example/api/auth/sso/callback",
      "https://forwarded.example/",
    ),
    {
      redirectUri: "http://localhost:3000/api/auth/sso/callback",
      postLogoutRedirectUri: "http://localhost:3000/",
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
