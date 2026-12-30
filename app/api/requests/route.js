import connectDB from "@/app/lib/mongodb";
import { getSessionUserId, SESSION_COOKIE_NAME } from "@/app/lib/auth";
import Request from "@/app/models/Request";
import User from "@/app/models/User";
import { normalizeUsername, USERNAME_PATTERN } from "@/app/lib/username";
import { rootIds, delegationEnabled } from "@/app/lib/admin";
import {
  getCurrentStage,
  getStageAssignee,
  INITIAL_WORKFLOW_STAGE,
  isWorkflowUntouched,
} from "@/app/lib/workflow";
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
      userId: getSessionUserId(request.cookies.get(SESSION_COOKIE_NAME)?.value),
    };
  } catch (error) {
    console.error("Failed to validate request session:", error);
    return { sessionError: true };
  }
};

const unauthorizedResponse = () =>
  jsonResponse({ message: "برای ادامه ابتدا وارد حساب کاربری خود شوید." }, 401);

const REQUIRED_FIELDS = [
  "requestUnit",
  "requestDate",
  "commodityDescription",
  "priceRange",
  "commodityUsage",
];
const CONFIRMATION_FIELDS = [
  "requester",
  "verifier",
  "approver",
  "deliverer",
  "recipient",
];
const WORKFLOW_ROLES = ["verifier", "approver", "deliverer", "recipient"];
const CONFIRMATION_LABELS = {
  requester: "درخواست‌کننده",
  verifier: "تأییدکننده",
  approver: "تصویب‌کننده",
  deliverer: "تحویل‌دهنده",
  recipient: "تحویل‌گیرنده",
};

const validateRequestData = (data) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { error: "داده‌های ارسالی معتبر نیستند." };
  }
  if (
    REQUIRED_FIELDS.some(
      (field) => typeof data[field] !== "string" || !data[field].trim(),
    )
  ) {
    return { error: "لطفاً همهٔ فیلدهای ضروری را کامل کنید." };
  }
  const fieldLimits = {
    requestUnit: 120,
    requestDate: 10,
    commodityDescription: 2000,
    priceRange: 200,
    commodityUsage: 2000,
    productLink: 2048,
    emallsProductLink: 2048,
    additionalDetails: 5000,
  };
  if (
    Object.entries(fieldLimits).some(
      ([field, max]) =>
        typeof data[field] === "string" && data[field].length > max,
    )
  ) {
    return { error: "طول یکی از فیلدهای واردشده بیش از حد مجاز است." };
  }
  if (data.quantity !== undefined && String(data.quantity).length > 12) {
    return { error: "تعداد واردشده معتبر نیست." };
  }
  if (
    data.priceCurrency !== undefined &&
    !["USD", "EUR", "IRR", "IRT"].includes(data.priceCurrency)
  ) {
    return { error: "واحد پول حدود قیمت معتبر نیست." };
  }

  const quantity = Number(data.quantity);
  const requestDate = new Date(`${data.requestDate}T00:00:00.000Z`);
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data.requestDate) ||
    Number.isNaN(requestDate.getTime()) ||
    requestDate.toISOString().slice(0, 10) !== data.requestDate
  ) {
    return { error: "تاریخ یا تعداد واردشده معتبر نیست." };
  }

  if (
    !data.confirmations ||
    CONFIRMATION_FIELDS.some(
      (field) =>
        typeof data.confirmations[field] !== "string" ||
        !data.confirmations[field].trim(),
    )
  ) {
    return { error: "اطلاعات تأیید و امضا را کامل کنید." };
  }
  if (
    CONFIRMATION_FIELDS.some((field) => data.confirmations[field].length > 128)
  ) {
    return { error: "طول نام یکی از تأییدکنندگان بیش از حد مجاز است." };
  }

  const productLink =
    typeof data.productLink === "string" ? data.productLink.trim() : "";
  const emallsProductLink =
    typeof data.emallsProductLink === "string"
      ? data.emallsProductLink.trim()
      : "";
  for (const link of [productLink, emallsProductLink]) {
    if (!link) continue;
    try {
      if (!["http:", "https:"].includes(new URL(link).protocol)) {
        return {
          error: "لینک محصول باید یک نشانی معتبر با http یا https باشد.",
        };
      }
    } catch {
      return { error: "لینک محصول باید یک نشانی معتبر با http یا https باشد." };
    }
  }

  return {
    value: {
      requestUnit: data.requestUnit.trim(),
      requestDate,
      commodityDescription: data.commodityDescription.trim(),
      quantity,
      priceRange: data.priceRange.trim(),
      priceCurrency: data.priceCurrency || "IRT",
      commodityUsage: data.commodityUsage.trim(),
      productLink,
      emallsProductLink,
      additionalDetails:
        typeof data.additionalDetails === "string"
          ? data.additionalDetails.trim()
          : "",
      confirmations: Object.fromEntries(
        CONFIRMATION_FIELDS.map((field) => [
          field,
          data.confirmations[field].trim(),
        ]),
      ),
    },
  };
};

/**
 * Turns the confirmation names into workflow accounts: the requester is always
 * the signed-in owner, and every next step must belong to a registered user so
 * the request can actually land in that user's panel.
 */
const resolveWorkflowConfirmations = async (ownerUsername, confirmations) => {
  const normalized = { requester: normalizeUsername(ownerUsername) };

  for (const role of WORKFLOW_ROLES) {
    const username = normalizeUsername(confirmations[role]);
    if (!USERNAME_PATTERN.test(username)) {
      return {
        error: `نام کاربری ${CONFIRMATION_LABELS[role]} معتبر نیست. برای گردش کار، نام کاربری حساب ثبت‌شده در سامانه را وارد کنید.`,
      };
    }
    if (
      ["verifier", "approver"].includes(role) &&
      username === normalized.requester
    )
      return {
        error:
          "درخواست‌کننده نمی‌تواند تأییدکننده یا تصویب‌کننده درخواست خودش باشد.",
      };
    normalized[role] = username;
  }

  const accounts = await User.find({
    username: { $in: Object.values(normalized) },
  })
    .select("username")
    .lean();
  const existingUsernames = new Set(
    accounts.map((account) => account.username),
  );
  const missingRoles = WORKFLOW_ROLES.filter(
    (role) => !existingUsernames.has(normalized[role]),
  );
  if (missingRoles.length > 0) {
    const missingList = missingRoles
      .map((role) => `${CONFIRMATION_LABELS[role]} «${normalized[role]}»`)
      .join("، ");
    return {
      error: `حساب کاربری برای ${missingList} پیدا نشد. نام کاربری حساب‌های ثبت‌شده در سامانه را وارد کنید.`,
    };
  }

  return { confirmations: normalized };
};

const findOwner = async (userId) => {
  const owner = await User.findById(userId).select("username").lean();
  return owner ? { id: userId, username: owner.username } : null;
};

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

  const validation = validateRequestData(data);
  if (validation.error) return jsonResponse({ message: validation.error }, 400);

  try {
    await connectDB();
    if (!Request.schema.path("owner")) {
      throw new Error("Request model is missing the owner schema path");
    }

    const owner = await findOwner(session.userId);
    if (!owner) {
      return jsonResponse({ message: "حساب کاربری پیدا نشد." }, 404);
    }
    const resolvedConfirmations = await resolveWorkflowConfirmations(
      owner.username,
      validation.value.confirmations,
    );
    if (resolvedConfirmations.error) {
      return jsonResponse({ message: resolvedConfirmations.error }, 400);
    }

    const savedRequest = await Request.create({
      owner: session.userId,
      deletedAt: null,
      ...validation.value,
      confirmations: resolvedConfirmations.confirmations,
      workflow: { stage: INITIAL_WORKFLOW_STAGE, history: [] },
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
    const id = request.nextUrl.searchParams.get("id");
    if (id) {
      if (!mongoose.isValidObjectId(id)) {
        return jsonResponse({ message: "شناسهٔ درخواست معتبر نیست." }, 400);
      }
      const ownedRequest = await Request.findOne({
        _id: id,
        owner: session.userId,
        deletedAt: null,
      })
        .select("-owner")
        .lean();
      if (!ownedRequest) {
        return jsonResponse(
          { message: "درخواستی با این شناسه پیدا نشد." },
          404,
        );
      }
      return jsonResponse({ request: ownedRequest });
    }

    const view = request.nextUrl.searchParams.get("view");
    const filter =
      view === "history"
        ? {
            owner: session.userId,
            deletedAt: null,
            status: { $in: ["cancelled", "completed", "rejected"] },
          }
        : {
            owner: session.userId,
            deletedAt: null,
            $or: [{ status: "active" }, { status: { $exists: false } }],
          };
    const requests = await Request.find(filter)
      .select("-owner")
      .sort(
        view === "history"
          ? { updatedAt: -1, cancelledAt: -1, createdAt: -1 }
          : { createdAt: -1 },
      )
      .lean();
    return jsonResponse({ requests });
  } catch (error) {
    console.error("Failed to load requests:", error);
    return jsonResponse({ message: "دریافت درخواست‌ها ناموفق بود." }, 500);
  }
}

export async function PUT(request) {
  const session = getRequestSession(request);
  if ("sessionError" in session) {
    return jsonResponse({ message: "بررسی نشست کاربری ناموفق بود." }, 500);
  }
  if (!session.userId) return unauthorizedResponse();

  const id = request.nextUrl.searchParams.get("id");
  if (!id || !mongoose.isValidObjectId(id)) {
    return jsonResponse({ message: "شناسهٔ درخواست معتبر نیست." }, 400);
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return jsonResponse({ message: "داده‌های ارسالی معتبر نیستند." }, 400);
  }
  const validation = validateRequestData(data);
  if (validation.error) return jsonResponse({ message: validation.error }, 400);

  try {
    await connectDB();
    const existingRequest = await Request.findOne({
      _id: id,
      owner: session.userId,
      deletedAt: null,
    }).lean();
    if (!existingRequest) {
      return jsonResponse({ message: "درخواستی با این شناسه پیدا نشد." }, 404);
    }
    const existingStatus = existingRequest.status ?? "active";
    if (existingStatus !== "active" || !isWorkflowUntouched(existingRequest)) {
      return jsonResponse(
        {
          message:
            "پس از ثبت تصمیم تأییدکنندهٔ مرحلهٔ اول، درخواست دیگر قابل ویرایش نیست.",
        },
        409,
      );
    }

    const owner = await findOwner(session.userId);
    if (!owner) {
      return jsonResponse({ message: "حساب کاربری پیدا نشد." }, 404);
    }
    const resolvedConfirmations = await resolveWorkflowConfirmations(
      owner.username,
      validation.value.confirmations,
    );
    if (resolvedConfirmations.error) {
      return jsonResponse({ message: resolvedConfirmations.error }, 400);
    }

    const updatedRequest = await Request.findOneAndUpdate(
      {
        _id: id,
        owner: session.userId,
        deletedAt: null,
        withdrawal: null,
        "workflow.history.0": { $exists: false },
        "workflow.stage": { $in: ["verifier", null] },
        updatedAt: existingRequest.updatedAt ?? null,
        $or: [{ status: "active" }, { status: { $exists: false } }],
      },
      {
        $set: {
          ...validation.value,
          confirmations: resolvedConfirmations.confirmations,
        },
      },
      { returnDocument: "after", runValidators: true },
    )
      .select("-owner")
      .lean();

    if (!updatedRequest) {
      return jsonResponse(
        { message: "درخواست تغییر کرده است. صفحه را تازه کنید." },
        409,
      );
    }
    return jsonResponse({
      message: "درخواست با موفقیت ویرایش شد.",
      request: updatedRequest,
    });
  } catch (error) {
    console.error("Failed to update request:", error);
    return jsonResponse(
      { message: "ویرایش درخواست در پایگاه داده ناموفق بود." },
      500,
    );
  }
}

async function withdraw(request, kind) {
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
    const match = {
      _id: id,
      owner: session.userId,
      deletedAt: null,
      withdrawal: null,
      status: { $in: ["active", null] },
    };
    const row = await Request.findOne(match).lean();
    const conflict = () =>
      jsonResponse(
        {
          message:
            "وضعیت درخواست تغییر کرده یا تقاضایی در انتظار بررسی است. صفحه را تازه کنید.",
        },
        409,
      );
    if (!row) return conflict();
    const now = new Date();
    const stage = getCurrentStage(row);
    if (!stage) return conflict();
    const untouched = isWorkflowUntouched(row);
    const raw = await request.text();
    let body;
    if (raw) {
      try {
        body = JSON.parse(raw);
      } catch {
        return jsonResponse({ message: "اطلاعات تقاضا معتبر نیست." }, 400);
      }
    }
    if (
      body !== undefined &&
      (!body || body.updatedAt !== (row.updatedAt?.toISOString() ?? null))
    )
      return conflict();
    let fields;
    if (untouched) {
      if (body !== undefined) return conflict();
      fields = {
        status: "cancelled",
        cancelledAt: now,
        "workflow.stage": "rejected",
        ...(kind === "delete" && { deletedAt: now }),
      };
    } else {
      const reason = typeof body?.reason === "string" ? body.reason.trim() : "";
      if (!reason || reason.length > 1000)
        return jsonResponse(
          {
            message:
              "پس از تأیید اولیه، توضیح دلیل لغو یا حذف الزامی است (حداکثر ۱۰۰۰ نویسه).",
          },
          400,
        );
      const owner = await findOwner(session.userId);
      if (!owner) return unauthorizedResponse();
      const assignee = getStageAssignee(row, stage);
      const reviewer =
        assignee && assignee !== owner.username ? assignee : null;
      if (!reviewer) {
        const admins = await User.exists({
          _id: { $ne: session.userId },
          ssoSubject: { $type: "string", $ne: "" },
          $or: [
            { _id: { $in: rootIds() } },
            ...(delegationEnabled() ? [{ officeAdmin: true }] : []),
          ],
        });
        if (!admins)
          return jsonResponse(
            { message: "مدیر دیگری برای بررسی این تقاضا در دسترس نیست." },
            409,
          );
      }
      fields = { withdrawal: { kind, reason, reviewer, stage, at: now } };
    }
    const updated = await Request.findOneAndUpdate(
      {
        ...match,
        updatedAt: row.updatedAt ?? null,
        "workflow.stage": row.workflow?.stage ?? null,
      },
      { $set: fields },
      { returnDocument: "after", runValidators: true },
    )
      .select("-owner")
      .lean();
    if (!updated) return conflict();
    return jsonResponse({
      message: untouched
        ? kind === "delete"
          ? "درخواست حذف شد."
          : "درخواست به سوابق منتقل شد."
        : "تقاضا برای بررسی ارسال شد.",
      request: updated,
    });
  } catch (error) {
    console.error("Withdrawal failed", error.name);
    return jsonResponse({ message: "ثبت عملیات ناموفق بود." }, 500);
  }
}

export async function PATCH(request) {
  return withdraw(request, "cancel");
}
export async function DELETE(request) {
  return withdraw(request, "delete");
}
