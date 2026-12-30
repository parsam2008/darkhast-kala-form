import { resolveAdmin } from "@/app/lib/admin-session";
import {
  adminRole,
  isRoot,
  delegationEnabled,
  validAdminWrite,
} from "@/app/lib/admin";
import { SESSION_COOKIE_NAME } from "@/app/lib/auth";
import { getCurrentStage, WORKFLOW_STAGES } from "@/app/lib/workflow";
import Request from "@/app/models/Request";
import User from "@/app/models/User";
import { z } from "zod";

const reply = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const fail = (message, status = 400) => reply({ message }, status);
const conflict = () => fail("اطلاعات تغییر کرده است. فهرست را تازه کنید.", 409);
const active = { status: { $in: ["active", null] } };
const pageSize = 12;

async function authorized(request, handle) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  try {
    const session = await resolveAdmin(token);
    if (session.status === 401) return fail("دوباره وارد شوید.", 401);
    if (session.status !== 200) return fail("دسترسی مدیریت ندارید.", 403);
    return await handle(session.username, session.role);
  } catch (error) {
    console.error("Admin operation failed", error.name);
    return fail("عملیات مدیریت انجام نشد. دوباره تلاش کنید.", 500);
  }
}

const query = z.object({
  view: z.enum(["requests", "users"]).default("requests"),
  q: z.string().trim().max(80).default(""),
  status: z
    .enum(["", "active", "completed", "cancelled", "rejected"])
    .default(""),
  stage: z.enum(["", ...WORKFLOW_STAGES]).default(""),
  sort: z.enum(["new", "old"]).default("new"),
  unit: z.string().trim().max(100).default(""),
  assignee: z.string().trim().max(32).default(""),
  from: z.union([z.literal(""), z.iso.date()]).default(""),
  until: z.union([z.literal(""), z.iso.date()]).default(""),
  page: z.coerce.number().int().min(1).max(1000000).default(1),
});

export function GET(request) {
  return authorized(request, async (_, role) => {
    const parsed = query.safeParse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    if (!parsed.success) return fail("فیلتر نامعتبر است.");
    const { view, q, status, stage, page } = parsed.data;
    const pattern = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const users = view === "users";
    const fields = users
      ? ["username", "email", "displayName"]
      : [
          "commodityDescription",
          "requestUnit",
          "confirmations.requester",
          ...WORKFLOW_STAGES.map((s) => "confirmations." + s),
        ];
    const filter = q
      ? { $or: fields.map((field) => ({ [field]: pattern })) }
      : {};
    if (!users) {
      if (stage || status === "active") Object.assign(filter, active);
      else if (status) filter.status = status;
      if (stage)
        filter["workflow.stage"] =
          stage === "verifier" ? { $in: [stage, null] } : stage;
    }
    const { sort, unit, assignee, from, until } = parsed.data;
    if (!users) {
      if (unit) filter.requestUnit = unit;
      if (from || until)
        filter.createdAt = {
          ...(from && { $gte: new Date(from + "T00:00:00+03:30") }),
          ...(until && { $lte: new Date(until + "T23:59:59.999+03:30") }),
        };
      if (assignee) {
        Object.assign(filter, active);
        filter.$and = [
          {
            $or: WORKFLOW_STAGES.map((s) => ({
              "workflow.stage": s === "verifier" ? { $in: [s, null] } : s,
              ["confirmations." + s]: assignee.toLowerCase(),
            })),
          },
        ];
      }
    }
    const model = users ? User : Request;
    const [total, groups, popular, response] = await Promise.all([
      model.countDocuments(filter),
      Request.aggregate([
        {
          $group: {
            _id: {
              status: { $ifNull: ["$status", "active"] },
              stage: { $ifNull: ["$workflow.stage", "verifier"] },
            },
            count: { $sum: 1 },
            duration: { $sum: { $subtract: ["$completedAt", "$createdAt"] } },
            finished: {
              $sum: { $cond: [{ $and: ["$completedAt", "$createdAt"] }, 1, 0] },
            },
          },
        },
      ]),
      Request.aggregate([
        { $group: { _id: "$commodityDescription", count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 3 },
      ]),
      Request.aggregate([
        { $match: { "workflow.history.0.at": { $exists: true } } },
        {
          $group: {
            _id: null,
            ms: {
              $avg: {
                $subtract: [
                  { $arrayElemAt: ["$workflow.history.at", 0] },
                  "$createdAt",
                ],
              },
            },
          },
        },
      ]),
    ]);
    const counts = { active: 0, completed: 0, cancelled: 0, rejected: 0 };
    const stages = { verifier: 0, approver: 0, deliverer: 0, recipient: 0 };
    for (const { _id, count } of groups) {
      counts[_id.status] += count;
      if (_id.status === "active") stages[_id.stage] += count;
    }
    const sum = (status, key) =>
      groups
        .filter((g) => g._id.status === status)
        .reduce((n, g) => n + g[key], 0);
    const finished = sum("completed", "finished");
    const metrics = {
      duration: finished
        ? Math.round(sum("completed", "duration") / finished / 3600000)
        : null,
    };
    const current = Math.min(page, Math.max(1, Math.ceil(total / pageSize)));
    const rows = await model
      .find(filter)
      .sort({ createdAt: sort === "old" ? 1 : -1, _id: -1 })
      .skip((current - 1) * pageSize)
      .limit(pageSize)
      .select(
        users
          ? "username displayName email createdAt updatedAt +ssoSubject +officeAdmin +officeEvents"
          : "-owner -priority +officeEvents",
      )
      .lean();
    const items = rows.map((row) => {
      if (!users)
        return {
          ...row,
          status: row.status ?? "active",
        };
      const {
        _id,
        username,
        displayName,
        email,
        createdAt,
        updatedAt,
        officeEvents,
      } = row;
      return {
        _id,
        username,
        displayName,
        email,
        createdAt,
        updatedAt,
        officeEvents,
        role: adminRole(row),
        linked: Boolean(row.ssoSubject),
      };
    });
    return reply({
      popular,
      responseHours:
        response[0]?.ms == null ? null : Math.round(response[0].ms / 3600000),
      metrics,
      canDelegate: role === "root" && delegationEnabled(),
      items,
      role,
      counts,
      stages,
      total,
      page: current,
      pageSize,
    });
  });
}

const edit = z
  .object({
    id: z.string().regex(/^[a-f\d]{24}$/),
    action: z.enum(["note", "assign", "cancel", "grant", "revoke"]),
    reason: z.string().trim().min(1).max(500),
    updatedAt: z.iso.datetime().nullable(),
    username: z.string().trim().toLowerCase().min(3).max(32).optional(),
  })
  .strict();

export function PATCH(request) {
  return authorized(request, async (actor, role) => {
    if (!validAdminWrite(request.headers))
      return fail("درخواست نامعتبر است.", 403);
    const parsed = edit.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return fail("اطلاعات عملیات یا دلیل آن معتبر نیست.");
    const { id, action, reason, username, updatedAt } = parsed.data;
    const match = {
      _id: id,
      updatedAt: updatedAt ? new Date(updatedAt) : null,
    };
    const event = { actor, action, reason, at: new Date() };
    if (action === "grant" || action === "revoke") {
      if (role !== "root" || !delegationEnabled() || isRoot(id))
        return fail("اجازهٔ تغییر این دسترسی را ندارید.", 403);
      const grant = action === "grant";
      const result = await User.updateOne(
        {
          ...match,
          ssoSubject: { $type: "string", $ne: "" },
          officeAdmin: grant ? { $ne: true } : true,
        },
        { $set: { officeAdmin: grant }, $push: { officeEvents: event } },
        { runValidators: true },
      );
      return result.modifiedCount
        ? reply({ message: "دسترسی کاربر تغییر کرد." })
        : conflict();
    }
    const row = await Request.findOne({ ...match, ...active }).lean();
    const stage = row && getCurrentStage(row);
    if (!stage || row.withdrawal) return conflict();
    if (action === "cancel" && row.confirmations?.requester === actor)
      return fail(
        "برای لغو درخواست خود از بخش درخواست‌های من اقدام کنید.",
        403,
      );
    event.stage = stage;
    const set = {};
    if (action === "assign") {
      if (
        ["verifier", "approver"].includes(stage) &&
        username === row.confirmations?.requester
      )
        return fail("تأیید درخواست خود مجاز نیست.");
      if (
        !username ||
        username === actor ||
        username === row.confirmations?.[stage] ||
        !(await User.exists({
          username,
          ssoSubject: { $type: "string", $ne: "" },
        }))
      )
        return fail("مسئول جدید را از کاربران موجود انتخاب کنید.");
      event.from = row.confirmations?.[stage];
      event.to = username;
      set["confirmations." + stage] = username;
    } else {
      if (action === "cancel") {
        set.status = "cancelled";
        set.cancelledAt = event.at;
        set["workflow.stage"] = "rejected";
      }
    }
    const result = await Request.updateOne(
      {
        ...match,
        ...active,
        withdrawal: null,
        "workflow.stage": row.workflow?.stage ?? null,
      },
      { $set: set, $push: { officeEvents: event } },
      { runValidators: true },
    );
    return result.modifiedCount
      ? reply({
          message:
            action === "assign" ? "مسئول مرحله تغییر کرد." : "تغییر ثبت شد.",
        })
      : conflict();
  });
}
