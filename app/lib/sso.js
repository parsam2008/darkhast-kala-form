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

export const getSsoConfig = () => {
  const clientSecret = process.env.SSO_CLIENT_SECRET;
  const isProduction = process.env.NODE_ENV === "production";
  const configuredRedirectUri = process.env.SSO_REDIRECT_URI;
  if (!clientSecret || (isProduction && !configuredRedirectUri)) {
    throw new Error("SSO_CLIENT_SECRET and production SSO_REDIRECT_URI must be configured");
  }
  const { redirectUri, postLogoutRedirectUri } = getSsoRedirectUris(
    isProduction,
    configuredRedirectUri,
    process.env.SSO_POST_LOGOUT_REDIRECT_URI,
  );
  const isAllowedRedirect = (value) => {
    const url = new URL(value);
    return !isProduction || url.protocol === "https:" ||
      ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  };
  const parsed = z.object({
    issuer: z.url({ protocol: /^https$/ }).transform((value) => value.replace(/\/$/, "")),
    redirectUri: z.url().refine(isAllowedRedirect, "Production SSO redirect URI must use HTTPS"),
    postLogoutRedirectUri: z.url().refine(isAllowedRedirect, "Production logout redirect URI must use HTTPS"),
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

export const getSsoCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 10 * 60,
});
