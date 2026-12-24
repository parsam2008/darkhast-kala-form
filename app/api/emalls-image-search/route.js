import { getSessionUserId, SESSION_COOKIE_NAME } from "@/app/lib/auth";
import { NextResponse } from "next/server";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const hasValidImageSignature = (bytes, type) => {
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === "image/webp") return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  if (type === "image/avif") return bytes.toString("ascii", 4, 8) === "ftyp" && /^(avif|avis)$/.test(bytes.toString("ascii", 8, 12));
  return false;
};
const hasAllowedExtension = (name, type) => {
  const extension = name.split(".").pop()?.toLowerCase();
  const expectedType = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" }[extension];
  return Boolean(expectedType && expectedType === type);
};

export async function POST(request) {
  try {
    const userId = getSessionUserId(request.cookies.get(SESSION_COOKIE_NAME)?.value);
    if (!userId) {
      return NextResponse.json({ message: "برای ادامه وارد حساب کاربری خود شوید." }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ message: "برای ادامه وارد حساب کاربری خود شوید." }, { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_IMAGE_SIZE + 64 * 1024) {
    return NextResponse.json({ message: "حجم عکس باید کمتر از ۵ مگابایت باشد." }, { status: 413 });
  }

  let file;
  try {
    const formData = await request.formData();
    const value = formData.get("image");
    if (value instanceof File) file = value;
  } catch {
    return NextResponse.json({ message: "فایل عکس قابل خواندن نیست." }, { status: 400 });
  }

  if (!file || file.size === 0) {
    return NextResponse.json({ message: "لطفاً یک عکس انتخاب کنید." }, { status: 400 });
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return NextResponse.json({ message: "حجم عکس باید کمتر از ۵ مگابایت باشد." }, { status: 413 });
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type) || !hasAllowedExtension(file.name, file.type)) {
    return NextResponse.json({ message: "فایل انتخاب‌شده مجاز نیست. فقط عکس‌های JPG، JPEG، PNG، WebP و AVIF با پسوند و محتوای هماهنگ پذیرفته می‌شوند." }, { status: 415 });
  }
  if (!hasValidImageSignature(Buffer.from(await file.arrayBuffer()), file.type)) {
    return NextResponse.json({ message: "محتوای فایل با فرمت اعلام‌شده مطابقت ندارد." }, { status: 415 });
  }

  try {
    const emallsForm = new FormData();
    emallsForm.set("action", "search");
    emallsForm.set("cropped_image", file, file.name || "product-image");

    const emallsStartedAt = performance.now();
    const response = await fetch("https://emalls.ir/api/ai_image_search/ImageVisualSearch?action=search", {
      method: "POST",
      body: emallsForm,
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const emallsWaitMs = performance.now() - emallsStartedAt;

    // Stream the JSON through instead of buffering, parsing, and serializing a
    // potentially large product list a second time on our server.
    return new Response(response.body, {
      status: response.ok ? 200 : 502,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "application/json; charset=utf-8",
        "Server-Timing": `emalls;dur=${emallsWaitMs.toFixed(1)}`,
      },
    });
  } catch (error) {
    console.error("Emalls image search failed:", error);
    return NextResponse.json(
      { message: "ارتباط با جست‌وجوی تصویری ایمالز برقرار نشد." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
