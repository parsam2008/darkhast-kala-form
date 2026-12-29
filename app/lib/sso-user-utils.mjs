import { createHash } from "node:crypto";
import { isValidUsername, normalizeUsername } from "./username.ts";

export const makeSsoUsername = (userinfo) => {
  const subject = String(userinfo.sub || "");
  const source = userinfo.preferred_username || userinfo.username || userinfo.email || "";
  const normalized = normalizeUsername(source)
    .replace(/[^\p{L}\p{N}._-]+/gu, "-")
    .replace(/^[._-]+|[._-]+$/g, "")
    .slice(0, 32);
  if (isValidUsername(normalized)) return normalized;
  const suffix = createHash("sha256").update(subject).digest("hex").slice(0, 20);
  return `sso-${suffix}`;
};
