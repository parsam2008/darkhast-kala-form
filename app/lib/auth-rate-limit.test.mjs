import assert from "node:assert/strict";
import test from "node:test";
import {
  createAuthRateLimiter,
  createMongoAuthRateLimitStore,
} from "./auth-rate-limit.js";

test("Mongo login reservations use an enabled pipeline and read the updated bucket", async () => {
  const store = createMongoAuthRateLimitStore({
    async init() {},
    async findOneAndUpdate(filter, update, options) {
      assert.deepEqual(filter, { key: "test" });
      assert.ok(Array.isArray(update));
      assert.equal(options.updatePipeline, true);
      assert.equal(options.returnDocument, "after");
      assert.equal(options.upsert, true);
      return { count: 1, windowStartedAt: new Date(1000), expiresAt: new Date(2000) };
    },
  });
  assert.deepEqual(await store.increment("test", 1000, 1000), {
    count: 1, windowStartedAt: 1000, expiresAt: 2000,
  });
});

class MemoryStore {
  buckets = new Map();

  async increment(key, windowMs, now) {
    const current = this.buckets.get(key);
    if (!current || current.expiresAt <= now) {
      const bucket = {
        key,
        count: 1,
        windowStartedAt: now,
        expiresAt: now + windowMs,
      };
      this.buckets.set(key, bucket);
      return bucket;
    }

    current.count += 1;
    return current;
  }

  async decrement(key, windowStartedAt) {
    const current = this.buckets.get(key);
    if (current?.windowStartedAt === windowStartedAt && current.count > 0) {
      current.count -= 1;
    }
  }
}

test("normalizes login identifiers before assigning independent limit buckets", async () => {
  const store = new MemoryStore();
  const limiter = createAuthRateLimiter({
    store,
    secret: "s".repeat(32),
    now: () => 1_000,
  });

  const login = await limiter.reserveLoginAttempt("User");
  const sameIdentifier = await limiter.reserveLoginAttempt(" user ");
  const differentIdentifier = await limiter.reserveLoginAttempt("another");
  assert.equal(login.allowed, true);
  assert.equal(sameIdentifier.allowed, true);
  assert.equal(login.reservation.key, sameIdentifier.reservation.key);
  assert.notEqual(login.reservation.key, differentIdentifier.reservation.key);
});

test("enforces five concurrent failed-login reservations and returns retry-after", async () => {
  const store = new MemoryStore();
  const limiter = createAuthRateLimiter({
    store,
    secret: "s".repeat(32),
    now: () => 1_000,
  });

  const results = await Promise.all(
    Array.from({ length: 8 }, () => limiter.reserveLoginAttempt("user")),
  );
  assert.equal(results.filter((result) => result.allowed).length, 5);
  const blocked = results.find((result) => !result.allowed);
  assert.equal(blocked.retryAfter, 900);
});

