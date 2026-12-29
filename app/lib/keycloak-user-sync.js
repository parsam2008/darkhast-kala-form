import { createHash } from "node:crypto";
import User from "../models/User.js";
import { makeSsoUsername } from "./sso-user-utils.mjs";

export async function syncKeycloakUser(userinfo, { UserModel = User } = {}) {
  const subject = typeof userinfo?.sub === "string" ? userinfo.sub.trim() : "";
  if (!subject) {
    throw new Error("Keycloak userinfo did not contain a verified subject.");
  }

  const profile = {
    email: typeof userinfo.email === "string"
      ? userinfo.email.trim().toLowerCase() || undefined
      : undefined,
    displayName: typeof userinfo.name === "string"
      ? userinfo.name.trim().slice(0, 120) || undefined
      : undefined,
  };

  const existingSsoUser = await UserModel.findOne({ ssoSubject: subject }).select("+ssoSubject");
  if (existingSsoUser) {
    if (profile.email && existingSsoUser.email !== profile.email) {
      existingSsoUser.email = profile.email;
    }
    if (profile.displayName && existingSsoUser.displayName !== profile.displayName) {
      existingSsoUser.displayName = profile.displayName;
    }
    if (existingSsoUser.isModified()) await existingSsoUser.save();
    return existingSsoUser;
  }

  const username = makeSsoUsername(userinfo);
  let user = await UserModel.findOne({ username }).select("+ssoSubject");
  if (user?.ssoSubject && user.ssoSubject !== subject) {
    const suffix = createHash("sha256").update(subject).digest("hex").slice(0, 20);
    user = await UserModel.findOne({ username: `sso-${suffix}` }).select("+ssoSubject");
  }

  if (user) {
    if (user.ssoSubject && user.ssoSubject !== subject) {
      throw new Error("Keycloak username could not be linked safely.");
    }
    user.ssoSubject = subject;
    if (profile.email && user.email !== profile.email) user.email = profile.email;
    if (profile.displayName && user.displayName !== profile.displayName) {
      user.displayName = profile.displayName;
    }
    if (user.isModified()) await user.save();
    return user;
  }

  try {
    return await UserModel.create({
      username,
      ssoSubject: subject,
      ...profile,
    });
  } catch (error) {
    if (error?.code === 11000) {
      const concurrentUser = await UserModel.findOne({ ssoSubject: subject })
        .select("+ssoSubject");
      if (concurrentUser) return concurrentUser;
    }
    throw error;
  }
}
