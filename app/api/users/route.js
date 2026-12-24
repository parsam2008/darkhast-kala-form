import connectDB from "@/app/lib/mongodb";
import { getSessionUserId, SESSION_COOKIE_NAME } from "@/app/lib/auth";
import User from "@/app/models/User";
import { NextResponse } from "next/server";

export async function GET(request) {
  let userId;
  try { userId = getSessionUserId(request.cookies.get(SESSION_COOKIE_NAME)?.value); }
  catch { return NextResponse.json({ message: "نشست کاربری معتبر نیست." }, { status: 401 }); }
  if (!userId) return NextResponse.json({ message: "ابتدا وارد حساب شوید." }, { status: 401 });
  try {
    await connectDB();
    const users = await User.find({}).select("username -_id").sort({ username: 1 }).lean();
    return NextResponse.json({ users: users.map((user) => user.username) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Failed to load workflow users:", error);
    return NextResponse.json({ message: "دریافت کاربران ناموفق بود." }, { status: 500 });
  }
}
