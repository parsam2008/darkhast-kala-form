import { adminRole } from "@/app/lib/admin";
import connectDB from "@/app/lib/mongodb";
import { clearLoginCookies } from "@/app/lib/logout";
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
    const user = await User.findById(userId).select("username +officeAdmin +ssoSubject").lean();
    if (!user) {
      const response = jsonResponse({ user: null });
      response.cookies.set(SESSION_COOKIE_NAME, "", {
        ...getSessionCookieOptions(request, false),
        maxAge: 0,
      });
      return response;
    }

    return jsonResponse({ user: { username: user.username, isAdmin: adminRole(user) !== "user", id: String(user._id) } });
  } catch (error) {
    console.error("Failed to read authentication session:", error);
    return jsonResponse(
      { message: "بررسی وضعیت ورود ناموفق بود." },
      500,
    );
  }
}

export async function DELETE(request) {
  return clearLoginCookies(jsonResponse({ message: "از حساب خارج شدید." }), request);
}
