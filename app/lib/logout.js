import { getSessionCookieOptions, SESSION_COOKIE_NAME } from "./auth.js";
import {
  SSO_ID_TOKEN_COOKIE,
  SSO_RETURN_TO_COOKIE,
  SSO_STATE_COOKIE,
  SSO_VERIFIER_COOKIE,
} from "./sso.js";

export function clearLoginCookies(response, request) {
  const options = { ...getSessionCookieOptions(request, false), maxAge: 0 };
  for (const name of [
    SESSION_COOKIE_NAME,
    SSO_ID_TOKEN_COOKIE,
    SSO_STATE_COOKIE,
    SSO_VERIFIER_COOKIE,
    SSO_RETURN_TO_COOKIE,
  ]) {
    response.cookies.set(name, "", options);
  }
  return response;
}
