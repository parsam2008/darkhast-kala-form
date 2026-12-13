import connectDB from "@/app/lib/mongodb";
import Request from "@/app/models/Request";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json(
      { message: "داده‌های ارسالی معتبر نیستند." },
      { status: 400 },
    );
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return NextResponse.json(
      { message: "داده‌های ارسالی معتبر نیستند." },
      { status: 400 },
    );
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
    return NextResponse.json(
      { message: "لطفاً همهٔ فیلدهای ضروری را کامل کنید." },
      { status: 400 },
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
    return NextResponse.json(
      { message: "تاریخ یا تعداد واردشده معتبر نیست." },
      { status: 400 },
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
    return NextResponse.json(
      { message: "اطلاعات تأیید و امضا را کامل کنید." },
      { status: 400 },
    );
  }

  try {
    await connectDB();
    const savedRequest = await Request.create({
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

    return NextResponse.json(
      { message: "درخواست با موفقیت ثبت شد.", id: savedRequest.id },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save request:", error);
    return NextResponse.json(
      { message: "ثبت درخواست در پایگاه داده ناموفق بود." },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    await connectDB();
    const requests = await Request.find();
    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Failed to load requests:", error);
    return NextResponse.json(
      { message: "دریافت درخواست‌ها ناموفق بود." },
      { status: 500 },
    );
  }
}

export async function DELETE(request) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id || !mongoose.isValidObjectId(id)) {
    return NextResponse.json(
      { message: "شناسهٔ درخواست معتبر نیست." },
      { status: 400 },
    );
  }

  try {
    await connectDB();
    const deletedRequest = await Request.findByIdAndDelete(id);
    if (!deletedRequest) {
      return NextResponse.json(
        { message: "درخواستی با این شناسه پیدا نشد." },
        { status: 404 },
      );
    }
    return NextResponse.json({ message: "درخواست حذف شد." });
  } catch (error) {
    console.error("Failed to delete request:", error);
    return NextResponse.json(
      { message: "حذف درخواست ناموفق بود." },
      { status: 500 },
    );
  }
}
