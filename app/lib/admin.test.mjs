import test from "node:test";
import assert from "node:assert/strict";
import { adminRole, isRoot, validAdminWrite } from "./admin.js";

test("only SSO accounts with server-side grants enter the office", (t) => {
  const previous = process.env.ADMIN_ALLOW_DELEGATION;
  delete process.env.ADMIN_ALLOW_DELEGATION;
  t.after(() => {
    if (previous === undefined) delete process.env.ADMIN_ALLOW_DELEGATION;
    else process.env.ADMIN_ALLOW_DELEGATION = previous;
  });
  const old = process.env.ADMIN_USER_IDS;
  t.after(() => {
    if (old === undefined) delete process.env.ADMIN_USER_IDS;
    else process.env.ADMIN_USER_IDS = old;
  });
  const account = { _id: "abc123456789012345678901", ssoSubject: "example" };
  delete process.env.ADMIN_USER_IDS;
  assert.equal(isRoot(undefined), false);
  assert.equal(adminRole(null), "user");
  assert.equal(adminRole(account), "user");
  assert.equal(adminRole({ ...account, officeAdmin: "false" }), "user");
  assert.equal(adminRole({ ...account, officeAdmin: true }), "user");
  process.env.ADMIN_USER_IDS =
    "111111111111111111111111, " + account._id.toUpperCase();
  assert.equal(adminRole(account), "root");
  const delegate = {
    ...account,
    _id: "222222222222222222222222",
    officeAdmin: true,
  };
  assert.equal(adminRole(delegate), "user");
  process.env.ADMIN_ALLOW_DELEGATION = "true";
  assert.equal(adminRole(delegate), "admin");
  assert.equal(adminRole({ ...account, officeAdmin: true }), "root");
  assert.equal(
    adminRole({ ...account, ssoSubject: undefined, officeAdmin: true }),
    "user",
  );
  assert.equal(
    adminRole({
      ...account,
      _id: "222222222222222222222222",
      username: account._id,
    }),
    "user",
  );
});
test("writes require trusted origin and JSON", () => {
  const headers = new Headers({
    "content-type": "application/json",
    origin: process.env.ADMIN_ORIGIN || "https://office.test",
    host: "office.test",
    "sec-fetch-site": "same-origin",
  });
  assert.equal(validAdminWrite(headers), true);
  headers.set("sec-fetch-site", "same-site");
  assert.equal(validAdminWrite(headers), false);
  headers.delete("sec-fetch-site");
  headers.delete("origin");
  assert.equal(validAdminWrite(headers), false);
});
