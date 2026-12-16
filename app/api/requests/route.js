import connectDB from "@/app/lib/mongodb";
import { getSessionUserId, SESSION_COOKIE_NAME } from "@/app/lib/auth";
import Request from "@/app/models/Request";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

const jsonResponse = (body, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

const getRequestSession = (request) => {
  try {
    return {
      userId: getSessionUserId(
        request.cookies.get(SESSION_COOKIE_NAME)?.value,
      ),
    };
  } catch (error) {
    console.error("Failed to validate request session:", error);
    return { sessionError: true };
  }
};

const unauthorizedResponse = () =>
  jsonResponse({ message: "برای ادامه ابتدا وارد حساب کاربری خود شوید." }, 401);

export async function POST(request) {
  const session = getRequestSession(request);
  if ("sessionError" in session) {
    return jsonResponse({ message: "بررسی نشست کاربری ناموفق بود." }, 500);
  }
  if (!session.userId) return unauthorizedResponse();

  let data;
  try {
    data = await request.json();
  } catch {
    return jsonResponse({ message: "داده‌های ارسالی معتبر نیستند." }, 400);
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return jsonResponse({ message: "داده‌های ارسالی معتبر نیستند." }, 400);
  }

  const requiredFields = [
    "requestUnit",
    "requestDate",
    "commodityDescription",
    "priceRange",
    "commodityUsage",
  ];
  if (
    requiredFields.some(
      (field) => typeof data[field] !== "string" || !data[field].trim(),
    )
  ) {
    return jsonResponse(
      { message: "لطفاً همهٔ فیلدهای ضروری را کامل کنید." },
      400,
    );
  }

  const quantity = Number(data.quantity);
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const requestDate = new Date(`${data.requestDate}T00:00:00.000Z`);
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    !datePattern.test(data.requestDate) ||
    Number.isNaN(requestDate.getTime()) ||
    requestDate.toISOString().slice(0, 10) !== data.requestDate
  ) {
    return jsonResponse(
      { message: "تاریخ یا تعداد واردشده معتبر نیست." },
      400,
    );
  }

  const confirmationFields = [
    "requester",
    "verifier",
    "approver",
    "deliverer",
    "recipient",
  ];
  if (
    !data.confirmations ||
    confirmationFields.some(
      (field) =>
        typeof data.confirmations[field] !== "string" ||
        !data.confirmations[field].trim(),
    )
  ) {
    return jsonResponse(
      { message: "اطلاعات تأیید و امضا را کامل کنید." },
      400,
    );
  }

  try {
    await connectDB();
    if (!Request.schema.path("owner")) {
      throw new Error("Request model is missing the owner schema path");
    }

    const savedRequest = await Request.create({
      owner: session.userId,
      requestUnit: data.requestUnit.trim(),
      requestDate,
      commodityDescription: data.commodityDescription.trim(),
      quantity,
      priceRange: data.priceRange.trim(),
      commodityUsage: data.commodityUsage.trim(),
      additionalDetails:
        typeof data.additionalDetails === "string"
          ? data.additionalDetails.trim()
          : "",
      confirmations: Object.fromEntries(
        confirmationFields.map((field) => [
          field,
          data.confirmations[field].trim(),
        ]),
      ),
    });
    if (savedRequest.owner?.toString() !== session.userId) {
      throw new Error(
        "Saved request owner does not match the authenticated user",
      );
    }

    return jsonResponse(
      { message: "درخواست با موفقیت ثبت شد.", id: savedRequest.id },
      201,
    );
  } catch (error) {
    console.error("Failed to save request:", error);
    return jsonResponse(
      { message: "ثبت درخواست در پایگاه داده ناموفق بود." },
      500,
    );
  }
}

export async function GET(request) {
  const session = getRequestSession(request);
  if ("sessionError" in session) {
    return jsonResponse({ message: "بررسی نشست کاربری ناموفق بود." }, 500);
  }
  if (!session.userId) return unauthorizedResponse();

  try {
    await connectDB();
    const requests = await Request.find({ owner: session.userId })
      .select("-owner")
      .sort({ createdAt: -1 })
      .lean();
    return jsonResponse({ requests });
  } catch (error) {
    console.error("Failed to load requests:", error);
    return jsonResponse({ message: "دریافت درخواست‌ها ناموفق بود." }, 500);
  }
}

export async function DELETE(request) {
  const session = getRequestSession(request);
  if ("sessionError" in session) {
    return jsonResponse({ message: "بررسی نشست کاربری ناموفق بود." }, 500);
  }
  if (!session.userId) return unauthorizedResponse();

  const id = request.nextUrl.searchParams.get("id");
  if (!id || !mongoose.isValidObjectId(id)) {
    return jsonResponse({ message: "شناسهٔ درخواست معتبر نیست." }, 400);
  }

  try {
    await connectDB();
    const deletedRequest = await Request.findOneAndDelete({
      _id: id,
      owner: session.userId,
    });
    if (!deletedRequest) {
      return jsonResponse(
        { message: "درخواستی با این شناسه پیدا نشد." },
        404,
      );
    }
    return jsonResponse({ message: "درخواست حذف شد." });
  } catch (error) {
    console.error("Failed to delete request:", error);
    return jsonResponse({ message: "حذف درخواست ناموفق بود." }, 500);
  }
}
