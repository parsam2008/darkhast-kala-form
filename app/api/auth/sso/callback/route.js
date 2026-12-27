import connectDB from "@/app/lib/mongodb";
import {
  createSessionToken,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "@/app/lib/auth";
import {
  getSsoConfig,
  getSsoCookieOptions,
  makeSsoUsername,
  safeReturnTo,
  SSO_CLIENT_ID,
  SSO_ID_TOKEN_COOKIE,
  SSO_RETURN_TO_COOKIE,
  SSO_STATE_COOKIE,
  SSO_VERIFIER_COOKIE,
} from "@/app/lib/sso";
import User from "@/app/models/User";
import { createHash } from "node:crypto";
import { z } from "zod";
import { NextResponse } from "next/server";

const clearSsoCookies = (request, response) => {
  const options = { ...getSsoCookieOptions(request), maxAge: 0 };
  response.cookies.set(SSO_STATE_COOKIE, "", options);
  response.cookies.set(SSO_VERIFIER_COOKIE, "", options);
  response.cookies.set(SSO_RETURN_TO_COOKIE, "", options);
  return response;
};

const ssoUserInfoSchema = z.object({
  sub: z.string().trim().min(1).max(255),
  email: z.string().max(320).optional(),
  name: z.string().max(120).optional(),
  preferred_username: z.string().max(128).optional(),
  username: z.string().max(128).optional(),
}).passthrough();
const ssoTokenSchema = z.object({
  access_token: z.string().min(1),
  id_token: z.string().min(1).optional(),
}).passthrough();

const redirectToAuthError = (request, code, baseUrl = request.url) =>
  clearSsoCookies(request, NextResponse.redirect(new URL(`/auth?error=${code}`, baseUrl), 303));

const syncUser = async (userinfo) => {
  const subject = typeof userinfo.sub === "string" ? userinfo.sub : "";
  if (!subject) throw new Error("Company SSO returned no subject");

  const profile = {
    email: typeof userinfo.email === "string" ? userinfo.email.trim().toLowerCase() : undefined,
    displayName:
      typeof userinfo.name === "string"
        ? userinfo.name.trim().slice(0, 120)
        : undefined,
  };

  const existingSsoUser = await User.findOne({ ssoSubject: subject }).select("+ssoSubject");
  if (existingSsoUser) {
    if (profile.email && existingSsoUser.email !== profile.email) existingSsoUser.email = profile.email;
    if (profile.displayName && existingSsoUser.displayName !== profile.displayName) existingSsoUser.displayName = profile.displayName;
    if (existingSsoUser.isModified()) await existingSsoUser.save();
    return existingSsoUser;
  }

  const preferredUsername = makeSsoUsername(userinfo);
  let user = await User.findOne({ username: preferredUsername }).select("+ssoSubject");
  if (user?.ssoSubject && user.ssoSubject !== subject) {
    const suffix = createHash("sha256").update(subject).digest("hex").slice(0, 20);
    user = await User.findOne({ username: `sso-${suffix}` }).select("+ssoSubject");
  }

  if (user) {
    if (user.ssoSubject && user.ssoSubject !== subject) {
      throw new Error("SSO username could not be linked safely");
    }
    user.ssoSubject = subject;
    if (profile.email && user.email !== profile.email) user.email = profile.email;
    if (profile.displayName && user.displayName !== profile.displayName) user.displayName = profile.displayName;
    if (user.isModified()) await user.save();
    return user;
  }

  try {
    return await User.create({
      username: preferredUsername,
      ssoSubject: subject,
      ...profile,
    });
  } catch (error) {
    if (error?.code === 11000) {
      const concurrentUser = await User.findOne({ ssoSubject: subject }).select("+ssoSubject");
      if (concurrentUser) return concurrentUser;
    }
    throw error;
  }
};

export async function GET(request) {
  let ssoConfig;
  try {
    ssoConfig = getSsoConfig(request);
  } catch (error) {
    console.error("Company SSO callback configuration failed:", error);
    return redirectToAuthError(request, "sso_config");
  }
  const { clientSecret, redirectUri, issuer } = ssoConfig;
  const redirectToError = (code) =>
    redirectToAuthError(request, code, redirectUri);
  const parameters = request.nextUrl.searchParams;
  const code = parameters.get("code");
  const state = parameters.get("state");
  const storedState = request.cookies.get(SSO_STATE_COOKIE)?.value;
  const verifier = request.cookies.get(SSO_VERIFIER_COOKIE)?.value;
  const returnTo = safeReturnTo(request.cookies.get(SSO_RETURN_TO_COOKIE)?.value);

  if (parameters.has("error")) return redirectToError("sso_provider");
  if (!code || !state) return redirectToError("sso_code");
  if (!storedState || state !== storedState) return redirectToError("sso_state");
  if (!verifier) return redirectToError("sso_pkce");

  try {
    const tokenBody = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: SSO_CLIENT_ID,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    });
    const tokenResponse = await fetch(`${issuer}/protocol/openid-connect/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: tokenBody,
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const rawTokenData = await tokenResponse.json().catch(() => ({}));
    if (!tokenResponse.ok) {
      console.error("Company SSO code exchange rejected:", tokenResponse.status, "provider_error");
      return redirectToError("sso_token");
    }
    const tokenResult = ssoTokenSchema.safeParse(rawTokenData);
    if (!tokenResult.success) {
      console.error("Company SSO token response was invalid");
      return redirectToError("sso_token");
    }
    const tokenData = tokenResult.data;

    const userinfoResponse = await fetch(`${issuer}/protocol/openid-connect/userinfo`, {
      headers: { Authorization: `Bearer ${tokenData.access_token}`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!userinfoResponse.ok) {
      console.error("Company SSO userinfo failed with status:", userinfoResponse.status);
      return redirectToError("sso_profile");
    }
    const userinfoResult = ssoUserInfoSchema.safeParse(await userinfoResponse.json());
    if (!userinfoResult.success) {
      console.error("Company SSO userinfo response was invalid");
      return redirectToError("sso_profile");
    }
    const userinfo = userinfoResult.data;

    let user;
    try {
      await connectDB();
      user = await syncUser(userinfo);
    } catch (error) {
      console.error("Company SSO user sync failed:", error);
      return redirectToError("sso_sync");
    }
    const response = NextResponse.redirect(new URL(returnTo, redirectUri), 303);
    response.cookies.set(
      SESSION_COOKIE_NAME,
      createSessionToken(user.id, false),
      getSessionCookieOptions(request, false),
    );
    if (typeof tokenData.id_token === "string") {
      response.cookies.set(SSO_ID_TOKEN_COOKIE, tokenData.id_token, {
        ...getSessionCookieOptions(request, false),
        maxAge: 12 * 60 * 60,
      });
    }
    return clearSsoCookies(request, response);
  } catch (error) {
    console.error("Company SSO callback failed:", error);
    return redirectToError("sso_callback");
  }
}
