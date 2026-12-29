import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const SESSION_COOKIE_NAME = "darkhast_session";

const sessionPayloadSchema = z.object({
  userId: z.string().regex(/^[a-f\d]{24}$/i),
  expiresAt: z.number().int().positive().safe(),
}).strict();
const sessionTokenSchema = z.string().regex(/^[a-f\d]{24}\.\d+\.[A-Za-z0-9_-]+$/i);

const parseBoolean = (value, fallback) => {
  if (value === undefined || value === null || value === "") return fallback;
  return ["true", "1", "yes", "on"].includes(String(value).toLowerCase());
};

const isSecureRequest = (request) => {
  if (!request) return false;
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
  }
  return request.headers.get("x-forwarded-ssl")?.toLowerCase() === "on";
};

export const shouldUseSecureCookies = (request) => {
  const explicit = process.env.SESSION_COOKIE_SECURE;
  if (explicit !== undefined && explicit !== "") {
    return parseBoolean(explicit, false);
  }
  if (process.env.NODE_ENV !== "production") return false;
  // Behind a TLS proxy the original protocol is not visible to the app, so
  // fall back to the forwarding headers instead of assuming an HTTPS origin.
  if (!request) return true;
  return isSecureRequest(request);
};

export const getSessionCookieOptions = (request, rememberMe) => {
  const options = {
    httpOnly: true,
    secure: shouldUseSecureCookies(request),
    sameSite: "lax",
    path: "/",
  };

  if (rememberMe) {
    options.maxAge = 30 * 24 * 60 * 60;
  }

  return options;
};

const getSessionSecret = () => {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 bytes");
  }

  return secret;
};

export const createSessionToken = (userId, rememberMe) => {
  const lifetime = rememberMe ? 30 * 24 * 60 * 60 : 12 * 60 * 60;
  const parsed = sessionPayloadSchema.parse({
    userId,
    expiresAt: Math.floor(Date.now() / 1000) + lifetime,
  });
  const payload = `${parsed.userId}.${parsed.expiresAt}`;
  const signature = createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
};

export const getSessionUserId = (token) => {
  if (!sessionTokenSchema.safeParse(token).success) return null;

  const [userId, expiresAtValue, signature, ...rest] = token.split(".");
  if (rest.length) return null;
  const parsed = sessionPayloadSchema.safeParse({ userId, expiresAt: Number(expiresAtValue) });
  if (!parsed.success || parsed.data.expiresAt <= Date.now() / 1000) {
    return null;
  }

  const payload = `${userId}.${expiresAtValue}`;
  const expectedSignature = createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest();

  let actualSignature;
  try {
    actualSignature = Buffer.from(signature, "base64url");
  } catch {
    return null;
  }

  if (
    actualSignature.length !== expectedSignature.length ||
    !timingSafeEqual(actualSignature, expectedSignature)
  ) {
    return null;
  }

  return parsed.data.userId;
};
