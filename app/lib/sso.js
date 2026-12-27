import { createHash } from "node:crypto";
import { z } from "zod";
import { isValidUsername, normalizeUsername } from "@/app/lib/username";
import { getSsoRedirectUris } from "./sso-redirects.mjs";
import { shouldUseSecureCookies } from "./auth";

export const SSO_ISSUER = process.env.SSO_ISSUER ||
  (process.env.NODE_ENV === "production" ? "" : "https://auth-dev.daricdp.ir/realms/dev");
export const SSO_CLIENT_ID = process.env.SSO_CLIENT_ID || "commodity-request";
export const SSO_STATE_COOKIE = "darkhast_sso_state";
export const SSO_VERIFIER_COOKIE = "darkhast_sso_verifier";
export const SSO_RETURN_TO_COOKIE = "darkhast_sso_return_to";
export const SSO_ID_TOKEN_COOKIE = "darkhast_sso_id_token";

const parseBoolean = (value, fallback) => {
  if (value === undefined || value === null || value === "") return fallback;
  return ["true", "1", "yes", "on"].includes(String(value).toLowerCase());
};

const isAllowedRedirect = (value, isProduction, allowInsecure) => {
  const url = new URL(value);
  if (!isProduction) return true;
  if (allowInsecure) return url.protocol === "http:" || url.protocol === "https:";
  return url.protocol === "https:" ||
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
};

export const getRequestOrigin = (request) => {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (host) {
    const forwardedProto = request.headers.get("x-forwarded-proto");
    const proto = forwardedProto ? forwardedProto.split(",")[0].trim() : "http";
    return `${proto}://${host}`;
  }
  return new URL(request.url).origin;
};

export const getSsoConfig = (request) => {
  const clientSecret = process.env.SSO_CLIENT_SECRET;
  const isProduction = process.env.NODE_ENV === "production";
  const allowInsecureRedirects = parseBoolean(process.env.SSO_ALLOW_INSECURE_REDIRECTS, false);
  const configuredRedirectUri = process.env.SSO_REDIRECT_URI;
  if (!clientSecret || (isProduction && !configuredRedirectUri)) {
    throw new Error("SSO_CLIENT_SECRET and production SSO_REDIRECT_URI must be configured");
  }
  const configured = getSsoRedirectUris(
    isProduction,
    configuredRedirectUri,
    process.env.SSO_POST_LOGOUT_REDIRECT_URI,
  );
  const origin = request ? getRequestOrigin(request) : null;
  const redirectUri = !isProduction && origin
    ? `${origin}/api/auth/sso/callback`
    : configured.redirectUri;
  const postLogoutRedirectUri = !isProduction && origin
    ? `${origin}/`
    : configured.postLogoutRedirectUri;
  const parsed = z.object({
    issuer: z.url({ protocol: /^https$/ }).transform((value) => value.replace(/\/$/, "")),
    redirectUri: z.url().refine(
      (value) => isAllowedRedirect(value, isProduction, allowInsecureRedirects),
      "SSO redirect URI must use HTTPS unless SSO_ALLOW_INSECURE_REDIRECTS is enabled",
    ),
    postLogoutRedirectUri: z.url().refine(
      (value) => isAllowedRedirect(value, isProduction, allowInsecureRedirects),
      "SSO logout redirect URI must use HTTPS unless SSO_ALLOW_INSECURE_REDIRECTS is enabled",
    ),
    clientSecret: z.string().min(1),
  }).parse({
    issuer: SSO_ISSUER,
    redirectUri,
    postLogoutRedirectUri,
    clientSecret,
  });
  return parsed;
};

export const getSsoCookieOptions = (request) => ({
  httpOnly: true,
  secure: shouldUseSecureCookies(request),
  sameSite: "lax",
  path: "/",
  maxAge: 10 * 60,
});

export const safeReturnTo = (value) =>
  typeof value === "string" &&
  value.startsWith("/") &&
  !value.startsWith("//") &&
  !value.includes("\\")
    ? value
    : "/panel";

export const makeSsoUsername = (userinfo) => {
  const subject = String(userinfo.sub || "");
  const source = userinfo.preferred_username || userinfo.username || userinfo.email || "";
  const normalized = normalizeUsername(source)
    .replace(/[^\p{L}\p{N}._-]+/gu, "-")
    .replace(/^[._-]+|[._-]+$/g, "")
    .slice(0, 32);
  if (isValidUsername(normalized)) return normalized;
  const suffix = createHash("sha256").update(subject).digest("hex").slice(0, 20);
  return `sso-${suffix}`;
};
