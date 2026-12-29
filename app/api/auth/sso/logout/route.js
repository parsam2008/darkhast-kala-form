import { NextResponse } from "next/server";
import { clearLoginCookies } from "@/app/lib/logout";

// Older clients still navigate here. Keep the redirect on the current site.
export async function GET(request) {
  return clearLoginCookies(new NextResponse(null, {
    status: 303,
    headers: { Location: "/", "Cache-Control": "no-store" },
  }), request);
}
