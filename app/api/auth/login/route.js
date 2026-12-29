import { NextResponse } from "next/server";
import { createLoginHandler } from "../../../lib/auth-login-handler.js";

const handleLogin = createLoginHandler({
  responseFactory: (body, init) => NextResponse.json(body, init),
  setSessionCookie: (response, name, value, options) =>
    response.cookies.set(name, value, options),
});

export async function POST(request) {
  return handleLogin(request);
}
