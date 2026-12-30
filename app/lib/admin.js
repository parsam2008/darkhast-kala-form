export function rootIds() {
  const ids = (process.env.ADMIN_USER_IDS ?? "")
    .split(",")
    .map((id) => id.trim().toLowerCase());
  return ids.every((id) => /^[a-f0-9]{24}$/.test(id)) ? ids : [];
}

export function isRoot(id) {
  return rootIds().includes(String(id));
}

export function delegationEnabled() {
  return process.env.ADMIN_ALLOW_DELEGATION === "true" && rootIds().length > 0;
}

export function adminRole(user) {
  if (
    !user?._id ||
    typeof user.ssoSubject !== "string" ||
    !user.ssoSubject.trim()
  )
    return "user";
  if (isRoot(user._id)) return "root";
  return delegationEnabled() && user.officeAdmin === true ? "admin" : "user";
}

export function validAdminWrite(headers) {
  if (headers.get("content-type")?.split(";")[0] !== "application/json")
    return false;
  const site = headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = headers.get("origin");
  try {
    const url = new URL(origin);
    if (!["https:", "http:"].includes(url.protocol) || url.origin !== origin)
      return false;
    if (process.env.ADMIN_ORIGIN) return origin === process.env.ADMIN_ORIGIN;
    return (
      url.host === headers.get("host") &&
      (site === "same-origin" || url.protocol === "https:")
    );
  } catch {
    return false;
  }
}
