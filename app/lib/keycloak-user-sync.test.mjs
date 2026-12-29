import assert from "node:assert/strict";
import test from "node:test";
import { syncKeycloakUser } from "./keycloak-user-sync.js";

const createUserModel = () => {
  const users = [];
  return {
    users,
    findOne(query) {
      return {
        select: async () => users.find((user) =>
          Object.entries(query).every(([key, value]) => user[key] === value),
        ) ?? null,
      };
    },
    async create(values) {
      const user = { ...values, _id: "507f1f77bcf86cd799439011", id: "507f1f77bcf86cd799439011" };
      users.push(user);
      return user;
    },
  };
};

test("creates a local user from a verified subject and normalized profile", async () => {
  const UserModel = createUserModel();
  const user = await syncKeycloakUser(
    {
      sub: "verified-subject",
      preferred_username: "  New.User ",
      email: " NEW@EXAMPLE.COM ",
      name: " New User ",
    },
    { UserModel },
  );

  assert.equal(user.username, "new.user");
  assert.equal(user.ssoSubject, "verified-subject");
  assert.equal(user.email, "new@example.com");
  assert.equal(user.displayName, "New User");
});

test("updates a previously synced user by verified subject", async () => {
  const UserModel = createUserModel();
  const existing = {
    username: "existing",
    ssoSubject: "verified-subject",
    email: "old@example.com",
    displayName: "Old Name",
    isModified: () => true,
    async save() {},
  };
  UserModel.users.push(existing);

  const user = await syncKeycloakUser(
    { sub: "verified-subject", email: "NEW@EXAMPLE.COM", name: "New Name" },
    { UserModel },
  );
  assert.equal(user, existing);
  assert.equal(user.email, "new@example.com");
  assert.equal(user.displayName, "New Name");
});

test("rejects profiles without a verified Keycloak subject", async () => {
  await assert.rejects(
    syncKeycloakUser({ preferred_username: "someone" }, { UserModel: createUserModel() }),
    /subject/i,
  );
});
