import assert from "node:assert/strict";
import test from "node:test";
import {
  loginRequestSchema,
  normalizeLoginIdentifier,
} from "./auth-form-schema.ts";

test("normalizes usernames and email addresses without changing passwords", () => {
  const login = loginRequestSchema.parse({
    loginId: "  User@Example.com ",
    password: " secret ",
    ignored: "value",
  });
  assert.deepEqual(login, {
    loginId: "user@example.com",
    password: " secret ",
  });
  assert.equal(normalizeLoginIdentifier("  USER.NAME "), "user.name");
});
