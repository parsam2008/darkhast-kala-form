import { getSessionCookieOptions, SESSION_COOKIE_NAME } from "@/app/lib/auth";
import {
  getSsoConfig,
  SSO_CLIENT_ID,
  SSO_ID_TOKEN_COOKIE,
} from "@/app/lib/sso";
import { NextResponse } from "next/server";

export async function GET(request) {
  const idToken = request.cookies.get(SSO_ID_TOKEN_COOKIE)?.value;
  let destination = new URL("/", request.url);

  try {
    const { postLogoutRedirectUri, issuer } = getSsoConfig(request);
    const logoutUrl = new URL(`${issuer}/protocol/openid-connect/logout`);
    logoutUrl.searchParams.set("client_id", SSO_CLIENT_ID);
    logoutUrl.searchParams.set("post_logout_redirect_uri", postLogoutRedirectUri);
    if (idToken) logoutUrl.searchParams.set("id_token_hint", idToken);
    destination = logoutUrl;
  } catch (error) {
    console.error("Could not build company SSO logout URL:", error);
  }

  const response = NextResponse.redirect(destination, 303);
  response.headers.set("Cache-Control", "no-store");
  for (const name of [SESSION_COOKIE_NAME, SSO_ID_TOKEN_COOKIE]) {
    response.cookies.set(name, "", {
      ...getSessionCookieOptions(request, false),
      maxAge: 0,
    });
  }
  return response;
}
