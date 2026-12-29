import { createHmac } from "node:crypto";
import AuthRateLimit from "../models/AuthRateLimit.js";
import { normalizeLoginIdentifier } from "./auth-form-schema.ts";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_LIMIT = 5;

export const createMongoAuthRateLimitStore = (Model = AuthRateLimit) => ({
  async increment(key, windowMs, now) {
    await Model.init();
    const timestamp = new Date(now);
    const expiry = new Date(now + windowMs);
    const bucket = await Model.findOneAndUpdate(
      { key },
      [
        {
          $set: {
            _windowExpired: {
              $or: [
                { $eq: [{ $type: "$windowStartedAt" }, "missing"] },
                { $lte: ["$expiresAt", timestamp] },
              ],
            },
          },
        },
        {
          $set: {
            windowStartedAt: {
              $cond: ["$_windowExpired", timestamp, "$windowStartedAt"],
            },
            count: {
              $cond: ["$_windowExpired", 1, { $add: ["$count", 1] }],
            },
            expiresAt: {
              $cond: ["$_windowExpired", expiry, "$expiresAt"],
            },
          },
        },
        { $unset: "_windowExpired" },
      ],
      { returnDocument: "after", upsert: true, updatePipeline: true },
    );

    return {
      count: bucket.count,
      windowStartedAt: bucket.windowStartedAt.getTime(),
      expiresAt: bucket.expiresAt.getTime(),
    };
  },

  async decrement(key, windowStartedAt) {
    await Model.updateOne(
      {
        key,
        windowStartedAt: new Date(windowStartedAt),
        count: { $gt: 0 },
      },
      { $inc: { count: -1 } },
    );
  },
});

export const createAuthRateLimiter = ({
  store,
  secret = process.env.SESSION_SECRET,
  now = Date.now,
}) => {
  if (!store || typeof store.increment !== "function" || typeof store.decrement !== "function") {
    throw new TypeError("An atomic rate-limit store is required.");
  }
  if (typeof secret !== "string" || Buffer.byteLength(secret) < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 bytes.");
  }

  const createKey = (action, subject) =>
    createHmac("sha256", secret).update(`${action}\0${subject}`).digest("hex");

  const reserve = async (action, subject, limit, windowMs) => {
    const key = createKey(action, subject);
    const bucket = await store.increment(key, windowMs, now());
    if (bucket.count > limit) {
      await store.decrement(key, bucket.windowStartedAt);
      return {
        allowed: false,
        retryAfter: Math.max(1, Math.ceil((bucket.expiresAt - now()) / 1000)),
      };
    }

    return {
      allowed: true,
      reservation: { key, windowStartedAt: bucket.windowStartedAt },
    };
  };

  return {
    reserveLoginAttempt(loginId) {
      return reserve(
        "login",
        normalizeLoginIdentifier(loginId),
        LOGIN_LIMIT,
        LOGIN_WINDOW_MS,
      );
    },

    async completeLoginAttempt(reservation, { failed }) {
      if (!failed && reservation) {
        await store.decrement(reservation.key, reservation.windowStartedAt);
      }
    },
  };
};

export const getAuthRateLimiter = () =>
  createAuthRateLimiter({ store: createMongoAuthRateLimitStore() });
