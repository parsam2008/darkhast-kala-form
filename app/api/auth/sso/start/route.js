import { randomBytes, createHash } from "node:crypto";
import {
  getSsoConfig,
  getSsoCookieOptions,
  getRequestOrigin,
  safeReturnTo,
  SSO_CLIENT_ID,
  SSO_RETURN_TO_COOKIE,
  SSO_STATE_COOKIE,
  SSO_VERIFIER_COOKIE,
} from "@/app/lib/sso";
import { NextResponse } from "next/server";

export async function GET(request) {
  let redirectUri;
  let issuer;
  try {
    ({ redirectUri, issuer } = getSsoConfig(request));
  } catch (error) {
    console.error("Could not start company SSO:", error);
    return NextResponse.redirect(new URL("/auth?error=sso_config", getRequestOrigin(request)));
  }

  const requestUrl = new URL(request.url);
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const authorizationUrl = new URL(`${issuer}/protocol/openid-connect/auth`);
  authorizationUrl.search = new URLSearchParams({
    client_id: SSO_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid profile email",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  }).toString();

  const response = NextResponse.redirect(authorizationUrl);
  const cookieOptions = getSsoCookieOptions(request);
  response.cookies.set(SSO_STATE_COOKIE, state, cookieOptions);
  response.cookies.set(SSO_VERIFIER_COOKIE, verifier, cookieOptions);
  response.cookies.set(
    SSO_RETURN_TO_COOKIE,
    safeReturnTo(requestUrl.searchParams.get("returnTo")),
    cookieOptions,
  );
  return response;
}
