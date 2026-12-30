import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME } from "../lib/auth";
import { resolveAdmin } from "../lib/admin-session";
import Office from "./Office";

export const metadata = {
  title: "مدیریت درخواست‌ها | دریک",
  robots: { index: false, follow: false },
};

async function ProtectedOffice() {
  const session = await resolveAdmin(
    (await cookies()).get(SESSION_COOKIE_NAME)?.value,
  );
  if (session.status === 401) redirect("/auth?returnTo=/admin");
  if (session.status !== 200) redirect("/panel");
  return <Office />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<p role="status">در حال بررسی دسترسی…</p>}>
      <ProtectedOffice />
    </Suspense>
  );
}
