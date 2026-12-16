import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import connectDB from "@/app/lib/mongodb";
import {
  createSessionToken,
  getSessionCookieOptions,
  getSessionUserId,
  SESSION_COOKIE_NAME,
} from "@/app/lib/auth";
import User from "@/app/models/User";
import { NextResponse } from "next/server";

const scryptAsync = promisify(scrypt);
const PASSWORD_HASH_LENGTH = 64;

const jsonResponse = (body, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

const normalizeUsername = (username) =>
  username.normalize("NFKC").trim().toLowerCase();

const hashPassword = async (password, salt) =>
  scryptAsync(password, salt, PASSWORD_HASH_LENGTH);

const isValidPassword = async (password, salt, expectedHash) => {
  const actualHash = await hashPassword(password, salt);
  const expected = Buffer.from(expectedHash, "hex");
  return (
    expected.length === actualHash.length &&
    timingSafeEqual(actualHash, expected)
  );
};

const setSessionCookie = (response, user, rememberMe) => {
  response.cookies.set(
    SESSION_COOKIE_NAME,
    createSessionToken(user.id, rememberMe),
    getSessionCookieOptions(rememberMe),
  );
  return response;
};

export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch {
    return jsonResponse({ message: "داده‌های ارسالی معتبر نیستند." }, 400);
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return jsonResponse({ message: "داده‌های ارسالی معتبر نیستند." }, 400);
  }

  const action = data.action;
  const rawUsername =
    typeof data.username === "string" ? data.username : "";
  const username = normalizeUsername(rawUsername);
  const password = typeof data.password === "string" ? data.password : "";
  const rememberMe = data.rememberMe === true;

  if (
    !["login", "signup"].includes(action) ||
    !/^[\p{L}\p{N}][\p{L}\p{N}._-]{2,31}$/u.test(username)
  ) {
    return jsonResponse(
      { message: "نام کاربری باید ۳ تا ۳۲ نویسه و بدون فاصله باشد." },
      400,
    );
  }

  if (password.length < 8 || password.length > 128) {
    return jsonResponse(
      { message: "رمز عبور باید بین ۸ تا ۱۲۸ نویسه باشد." },
      400,
    );
  }

  if (
    action === "signup" &&
    (typeof data.confirmPassword !== "string" ||
      data.confirmPassword !== password)
  ) {
    return jsonResponse({ message: "تکرار رمز عبور مطابقت ندارد." }, 400);
  }

  try {
    await connectDB();

    let user;
    if (action === "signup") {
      const passwordSalt = randomBytes(16).toString("hex");
      const passwordHash = (await hashPassword(password, passwordSalt)).toString(
        "hex",
      );

      try {
        user = await User.create({ username, passwordHash, passwordSalt });
      } catch (error) {
        if (error?.code === 11000) {
          return jsonResponse(
            { message: "این نام کاربری قبلاً ثبت شده است." },
            409,
          );
        }
        throw error;
      }
    } else {
      user = await User.findOne({ username }).select(
        "+passwordHash +passwordSalt",
      );
      if (
        !user ||
        !(await isValidPassword(
          password,
          user.passwordSalt,
          user.passwordHash,
        ))
      ) {
        return jsonResponse(
          { message: "نام کاربری یا رمز عبور اشتباه است." },
          401,
        );
      }
    }

    return setSessionCookie(
      jsonResponse({
        user: { username: user.username },
        message:
          action === "signup"
            ? "حساب کاربری ساخته شد."
            : "با موفقیت وارد شدید.",
      }),
      user,
      rememberMe,
    );
  } catch (error) {
    console.error("Authentication request failed:", error);
    return jsonResponse(
      { message: "انجام عملیات ورود یا ثبت‌نام ناموفق بود." },
      500,
    );
  }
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
          ...getSessionCookieOptions(false),
          maxAge: 0,
        });
      }
      return response;
    }

    await connectDB();
    const user = await User.findById(userId).select("username");
    if (!user) {
      const response = jsonResponse({ user: null });
      response.cookies.set(SESSION_COOKIE_NAME, "", {
        ...getSessionCookieOptions(false),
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
    ...getSessionCookieOptions(false),
    maxAge: 0,
  });
  return response;
}
