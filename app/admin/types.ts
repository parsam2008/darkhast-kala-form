import type { PanelWorkflowRequest } from "../panel/workflowTypes";
import type { WorkflowStage } from "../lib/workflow";

export const statuses = {
  active: "در جریان",
  completed: "تکمیل‌شده",
  rejected: "ردشده",
  cancelled: "لغوشده",
};
export const roles = { root: "مدیر اصلی", admin: "مدیر", user: "کاربر" };
export const actions = {
  note: "یادداشت داخلی",
  assign: "تغییر مسئول",
  cancel: "لغو درخواست",
  grant: "اعطای مدیریت",
  revoke: "حذف دسترسی مدیریت",
};
export type Action = keyof typeof actions;
export type Status = keyof typeof statuses;
type RecordInfo = {
  deletedAt?: string;
  _id: string;
  updatedAt: string | null;
  createdAt: string | null;
  officeEvents?: {
    action: Action;
    actor: string;
    reason: string;
    at: string;
    stage?: WorkflowStage;
    from?: string;
    to?: string;
  }[];
};
export type Item = RecordInfo &
  (
    | PanelWorkflowRequest
    | {
        username: string;
        email?: string;
        displayName?: string;
        role: keyof typeof roles;
        linked: boolean;
      }
  );
export type Result = {
  metrics: { duration: number | null };
  popular: { _id: string; count: number }[];
  responseHours: number | null;
  canDelegate: boolean;
  items: Item[];
  role: keyof typeof roles;
  total: number;
  page: number;
  pageSize: number;
  counts: Record<Status, number>;
  stages: Record<WorkflowStage, number>;
};
export const number = (n: number) => n.toLocaleString("fa-IR");
export const date = (s: string | null, full = false) =>
  s
    ? new Date(s).toLocaleString("fa-IR", {
        dateStyle: "medium",
        timeStyle: full ? "short" : undefined,
        timeZone: "Asia/Tehran",
      })
    : "—";
