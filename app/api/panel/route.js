import connectDB from "@/app/lib/mongodb";
import { getSessionUserId, SESSION_COOKIE_NAME } from "@/app/lib/auth";
import Request from "@/app/models/Request";
import User from "@/app/models/User";
import { NextResponse } from "next/server";

const ACTIVITY_MONTHS = 6;
const RECENT_REQUESTS_LIMIT = 5;

const jsonResponse = (body, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

const normalizeStatus = (status) =>
  status === "cancelled" || status === "completed" ? status : "active";

const getMonthKey = (date) =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;

const buildActivityBuckets = (requests, referenceDate = new Date()) => {
  const buckets = [];
  for (let offset = ACTIVITY_MONTHS - 1; offset >= 0; offset -= 1) {
    const start = new Date(
      Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth() - offset, 1),
    );
    buckets.push({
      month: getMonthKey(start),
      monthStart: start.toISOString(),
      count: 0,
    });
  }

  const bucketByMonth = new Map(buckets.map((bucket) => [bucket.month, bucket]));
  for (const request of requests) {
    if (!request.createdAt) continue;
    const createdAt = new Date(request.createdAt);
    if (Number.isNaN(createdAt.getTime())) continue;
    const bucket = bucketByMonth.get(getMonthKey(createdAt));
    if (bucket) bucket.count += 1;
  }

  return buckets;
};

const summarizeRequests = (requests) => {
  const stats = {
    total: requests.length,
    active: 0,
    completed: 0,
    cancelled: 0,
  };

  for (const request of requests) {
    const status = normalizeStatus(request.status);
    stats[status] += 1;
  }

  return stats;
};

const toRecentRequest = (request) => ({
  _id: request._id?.toString?.() ?? String(request._id),
  commodityDescription: request.commodityDescription,
  requestUnit: request.requestUnit,
  quantity: request.quantity,
  priceRange: request.priceRange,
  priceCurrency: request.priceCurrency,
  status: normalizeStatus(request.status),
  createdAt: request.createdAt,
});

export async function GET(request) {
  let userId;
  try {
    userId = getSessionUserId(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  } catch (error) {
    console.error("Failed to validate panel session:", error);
    return jsonResponse({ message: "بررسی نشست کاربری ناموفق بود." }, 500);
  }

  if (!userId) {
    return jsonResponse(
      { message: "برای دیدن پنل ابتدا وارد حساب کاربری خود شوید." },
      401,
    );
  }

  const fromRaw = request.nextUrl.searchParams.get("from");
  const fromDate = fromRaw ? new Date(`${fromRaw}T00:00:00.000Z`) : null;

  try {
    await connectDB();

    const user = await User.findById(userId).select("username createdAt").lean();
    if (!user) {
      return jsonResponse({ message: "حساب کاربری پیدا نشد." }, 404);
    }

    const requestFilter = { owner: userId };
    if (fromDate && !Number.isNaN(fromDate.getTime())) {
      requestFilter.createdAt = { $gte: fromDate };
    }

    const requests = await Request.find(requestFilter)
      .select(
        "commodityDescription requestUnit quantity priceRange priceCurrency status createdAt",
      )
      .sort({ createdAt: -1 })
      .lean();

    return jsonResponse({
      user: {
        username: user.username,
        joinedAt: user.createdAt ? new Date(user.createdAt).toISOString() : null,
      },
      stats: summarizeRequests(requests),
      recent: requests.slice(0, RECENT_REQUESTS_LIMIT).map(toRecentRequest),
      activity: buildActivityBuckets(requests),
    });
  } catch (error) {
    console.error("Failed to load panel data:", error);
    return jsonResponse({ message: "دریافت اطلاعات پنل ناموفق بود." }, 500);
  }
}
