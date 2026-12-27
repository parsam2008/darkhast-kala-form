import connectDB from "@/app/lib/mongodb";
import { getSessionUserId, SESSION_COOKIE_NAME } from "@/app/lib/auth";
import { canDecideWorkflow } from "@/app/lib/authorization";
import Request from "@/app/models/Request";
import User from "@/app/models/User";
import { normalizeUsername } from "@/app/lib/username";
import {
  getCurrentStage,
  getNextStage,
  getStageAssignee,
  isAwaiting,
  STAGE_COPY,
  WORKFLOW_STAGES,
} from "@/app/lib/workflow";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

const DONE_LIMIT = 20;
const ACTION_VALUES = ["approve", "reject"];

const jsonResponse = (body, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

const getWorkflowSession = (request) => {
  try {
    return {
      userId: getSessionUserId(request.cookies.get(SESSION_COOKIE_NAME)?.value),
    };
  } catch (error) {
    console.error("Failed to validate workflow session:", error);
    return { sessionError: true };
  }
};

const unauthorizedResponse = () =>
  jsonResponse({ message: "برای ادامه ابتدا وارد حساب کاربری خود شوید." }, 401);

const toIso = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const serializeWorkflowRequest = (request) => ({
  _id: request._id?.toString?.() ?? String(request._id),
  commodityDescription: request.commodityDescription,
  requestUnit: request.requestUnit,
  requestDate: toIso(request.requestDate),
  quantity: request.quantity,
  priceRange: request.priceRange,
  priceCurrency: request.priceCurrency,
  commodityUsage: request.commodityUsage,
  productLink: request.productLink || "",
  emallsProductLink: request.emallsProductLink || "",
  additionalDetails: request.additionalDetails || "",
  confirmations: request.confirmations || {},
  status: request.status || "active",
  createdAt: toIso(request.createdAt),
  updatedAt: toIso(request.updatedAt),
  completedAt: toIso(request.completedAt),
  cancelledAt: toIso(request.cancelledAt),
  owner: {
    username:
      request.owner && typeof request.owner === "object"
        ? (request.owner.username ?? null)
        : null,
  },
  workflow: {
    stage: request.workflow?.stage ?? null,
    history: (request.workflow?.history ?? []).map((entry) => ({
      stage: entry.stage,
      actor: entry.actor,
      decision: entry.decision,
      reason: entry.reason || "",
      at: toIso(entry.at),
    })),
  },
});

const findCurrentUser = async (userId) => {
  const user = await User.findById(userId).select("username").lean();
  return user ? normalizeUsername(user.username) : null;
};
export async function GET(request) {
  const session = getWorkflowSession(request);
  if ("sessionError" in session) {
    return jsonResponse({ message: "بررسی نشست کاربری ناموفق بود." }, 500);
  }
  if (!session.userId) return unauthorizedResponse();

  try {
    await connectDB();
    const username = await findCurrentUser(session.userId);
    if (!username) {
      return jsonResponse({ message: "حساب کاربری پیدا نشد." }, 404);
    }

    const awaitingCandidates = await Request.find({
      $and: [
        { $or: [{ status: "active" }, { status: { $exists: false } }] },
        { cancelledAt: null },
        {
          $or: WORKFLOW_STAGES.map((stage) => ({
            [`confirmations.${stage}`]: username,
          })),
        },
      ],
    })
      .populate("owner", "username")
      .sort({ createdAt: -1 })
      .lean();

    const inbox = awaitingCandidates.filter((item) =>
      isAwaiting(item, username),
    );

    const actedRequests = await Request.find({
      "workflow.history.actor": username,
    })
      .populate("owner", "username")
      .sort({ updatedAt: -1 })
      .limit(DONE_LIMIT)
      .lean();

    return jsonResponse({
      currentUsername: username,
      inbox: inbox.map(serializeWorkflowRequest),
      done: actedRequests.map(serializeWorkflowRequest),
    });
  } catch (error) {
    console.error("Failed to load workflow:", error);
    return jsonResponse({ message: "دریافت گردش کار ناموفق بود." }, 500);
  }
}

export async function POST(request) {
  const session = getWorkflowSession(request);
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
  const action = data?.action;
  if (!ACTION_VALUES.includes(action)) {
    return jsonResponse({ message: "عملیات خواسته‌شده معتبر نیست." }, 400);
  }
  const reason = typeof data?.reason === "string" ? data.reason.trim() : "";
  if (action === "reject" && !reason) {
    return jsonResponse({ message: "برای رد درخواست، دلیل را وارد کنید." }, 400);
  }

  try {
    await connectDB();
    const username = await findCurrentUser(session.userId);
    if (!username) {
      return jsonResponse({ message: "حساب کاربری پیدا نشد." }, 404);
    }

    const existingRequest = await Request.findById(id).lean();
    if (!existingRequest) {
      return jsonResponse({ message: "درخواستی با این شناسه پیدا نشد." }, 404);
    }

    const currentStatus = existingRequest.status ?? "active";
    if (currentStatus !== "active") {
      return jsonResponse(
        { message: "این درخواست دیگر در گردش کار نیست." },
        409,
      );
    }

    const stage = getCurrentStage(existingRequest);
    if (!stage || !canDecideWorkflow({
      actor: username,
      assignee: getStageAssignee(existingRequest, stage),
      stage,
      status: currentStatus,
    })) {
      return jsonResponse(
        { message: "این درخواست در مرحلهٔ شما در گردش کار نیست." },
        403,
      );
    }

    const now = new Date();
    const decision = action === "approve" ? "approved" : "rejected";
    const nextStage = action === "approve" ? getNextStage(stage) : null;

    const setFields = {};
    let message;
    if (decision === "rejected") {
      setFields["workflow.stage"] = "rejected";
      setFields.status = "rejected";
      message = "درخواست رد شد و به سوابق درخواست‌کننده منتقل شد.";
    } else if (nextStage === "done") {
      setFields["workflow.stage"] = "done";
      setFields.status = "completed";
      setFields.completedAt = now;
      message = "درخواست تکمیل شد.";
    } else {
      setFields["workflow.stage"] = nextStage;
      const nextAssignee = normalizeUsername(
        existingRequest.confirmations?.[nextStage],
      );
      message = `درخواست تأیید شد و برای مرحله «${STAGE_COPY[nextStage].role}» به پنل ${nextAssignee} ارسال شد.`;
    }

    const updatedRequest = await Request.findOneAndUpdate(
      {
        _id: id,
        $or: [{ status: "active" }, { status: { $exists: false } }],
        [`confirmations.${stage}`]: username,
        "workflow.stage": existingRequest.workflow?.stage ?? null,
      },
      {
        $set: setFields,
        $push: {
          "workflow.history": {
            stage,
            actor: username,
            decision,
            reason: decision === "rejected" ? reason : "",
            at: now,
          },
        },
      },
      { new: true, runValidators: true },
    )
      .populate("owner", "username")
      .lean();

    if (!updatedRequest) {
      return jsonResponse(
        {
          message:
            "وضعیت این درخواست هم‌زمان تغییر کرد. صفحه را دوباره بارگذاری کنید.",
        },
        409,
      );
    }

    return jsonResponse({
      message,
      request: serializeWorkflowRequest(updatedRequest),
    });
  } catch (error) {
    console.error("Failed to update workflow:", error);
    return jsonResponse({ message: "به‌روزرسانی گردش کار ناموفق بود." }, 500);
  }
}
