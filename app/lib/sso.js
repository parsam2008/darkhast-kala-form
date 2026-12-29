import { shouldUseSecureCookies } from "./auth.js";
import { z } from "zod";
import { safeReturnTo } from "./auth-redirects.mjs";
import { getSsoRedirectUris } from "./sso-redirects.mjs";
import { makeSsoUsername } from "./sso-user-utils.mjs";

export { makeSsoUsername, safeReturnTo };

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

export const getSsoDirectGrantConfig = ({
  issuer = SSO_ISSUER,
  clientId = SSO_CLIENT_ID,
  clientSecret = process.env.SSO_CLIENT_SECRET,
} = {}) => {
  const parsed = z.object({
    issuer: z.url({ protocol: /^https$/ }).transform((value) => value.replace(/\/$/, "")),
    clientId: z.string().min(1),
    clientSecret: z.string().min(1),
  }).parse({
    issuer,
    clientId,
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
