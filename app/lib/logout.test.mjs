import assert from "node:assert/strict";
import test from "node:test";
import { NextResponse } from "next/server.js";
import { clearLoginCookies } from "./logout.js";

test("local logout expires session and legacy SSO cookies without redirecting", () => {
  const response = clearLoginCookies(NextResponse.json({}));
  assert.equal(response.headers.get("location"), null);
  const cookies = response.cookies.getAll();
  assert.deepEqual(cookies.map(({ name }) => name).sort(), [
    "darkhast_session",
    "darkhast_sso_id_token",
    "darkhast_sso_return_to",
    "darkhast_sso_state",
    "darkhast_sso_verifier",
  ]);
  for (const cookie of cookies) {
    assert.equal(cookie.path, "/");
    assert.equal(cookie.value, "");
    assert.equal(cookie.maxAge, 0);
  }
});
