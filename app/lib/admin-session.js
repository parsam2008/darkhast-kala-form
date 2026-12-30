import connectDB from "./mongodb";
import { getSessionUserId } from "./auth";
import { adminRole } from "./admin";
import User from "../models/User";

export async function resolveAdmin(token) {
  const id = getSessionUserId(token);
  if (!id) return { status: 401 };
  await connectDB();
  const user = await User.findById(id)
    .select("username +ssoSubject +officeAdmin")
    .lean();
  const role = adminRole(user);
  if (role === "user") return { status: 403 };
  return { status: 200, role, username: user.username };
}
