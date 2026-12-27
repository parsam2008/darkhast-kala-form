import connectDB from "@/app/lib/mongodb";
import { getSessionCookieOptions, getSessionUserId, SESSION_COOKIE_NAME } from "@/app/lib/auth";
import User from "@/app/models/User";
import { NextResponse } from "next/server";

const jsonResponse = (body, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

export async function POST() {
  return jsonResponse(
    { message: "برای ورود از حساب یکپارچهٔ سازمانی استفاده کنید." },
    410,
  );
}

export async function GET(request) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  let userId;

  try {
    userId = getSessionUserId(token);
    if (!userId) {
      const response = jsonResponse({ user: null });
      if (token) {
        response.cookies.set(SESSION_COOKIE_NAME, "", {
          ...getSessionCookieOptions(request, false),
          maxAge: 0,
        });
      }
      return response;
    }

    await connectDB();
    const user = await User.findById(userId).select("username").lean();
    if (!user) {
      const response = jsonResponse({ user: null });
      response.cookies.set(SESSION_COOKIE_NAME, "", {
        ...getSessionCookieOptions(request, false),
        maxAge: 0,
      });
      return response;
    }

    return jsonResponse({ user: { username: user.username } });
  } catch (error) {
    console.error("Failed to read authentication session:", error);
    return jsonResponse(
      { message: "بررسی وضعیت ورود ناموفق بود." },
      500,
    );
  }
}

export async function DELETE() {
  const response = jsonResponse({ message: "از حساب خارج شدید." });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    ...getSessionCookieOptions(request, false),
    maxAge: 0,
  });
  return response;
}
