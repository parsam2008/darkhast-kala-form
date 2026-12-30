import { normalizeUsername } from "./username";

export const WORKFLOW_STAGES = [
  "verifier",
  "approver",
  "deliverer",
  "recipient",
] as const;

export type WorkflowStage = (typeof WORKFLOW_STAGES)[number];
export type WorkflowStageState = WorkflowStage | "done" | "rejected";
export type WorkflowDecision = "approved" | "rejected";

export type WorkflowHistoryEntry = {
  stage: WorkflowStage;
  actor: string;
  decision: WorkflowDecision;
  at: string;
  reason?: string;
};

export type WorkflowSnapshot = {
  stage?: string | null;
  history?: WorkflowHistoryEntry[] | null;
};

export type WorkflowRequestShape = {
  status?: string | null;
  confirmations?: Record<string, string> | null;
  workflow?: WorkflowSnapshot | null;
};

type StageCopy = {
  role: string;
  action: string;
  checkpoint: string;
};

export const STAGE_COPY: Record<WorkflowStage, StageCopy> = {
  verifier: {
    role: "تأییدکننده",
    action: "تأیید درخواست",
    checkpoint: "بررسی تأییدکننده",
  },
  approver: {
    role: "تصویب‌کننده",
    action: "تصویب درخواست",
    checkpoint: "تصویب درخواست",
  },
  deliverer: {
    role: "تحویل‌دهنده",
    action: "آماده‌سازی و تحویل",
    checkpoint: "آماده‌سازی و تحویل",
  },
  recipient: {
    role: "تحویل‌گیرنده",
    action: "تأیید تحویل",
    checkpoint: "تحویل به درخواست‌کننده",
  },
};

export const INITIAL_WORKFLOW_STAGE: WorkflowStage = "verifier";

export const isWorkflowStage = (value: unknown): value is WorkflowStage =>
  typeof value === "string" &&
  (WORKFLOW_STAGES as readonly string[]).includes(value);

export const getNextStage = (stage: WorkflowStage): WorkflowStage | "done" => {
  const index = WORKFLOW_STAGES.indexOf(stage);
  return WORKFLOW_STAGES[index + 1] ?? "done";
};

/**
 * Resolves the effective stage of a request. Legacy records without a stored
 * workflow stage start at the verifier step, matching new submissions.
 */
export const getWorkflowStage = (
  request: WorkflowRequestShape,
): WorkflowStageState => {
  const storedStage = request.workflow?.stage;
  if (storedStage === "rejected") return "rejected";
  if (request.status === "cancelled") return "rejected";
  if (request.status === "completed" || storedStage === "done") return "done";
  return isWorkflowStage(storedStage) ? storedStage : INITIAL_WORKFLOW_STAGE;
};

export const getCurrentStage = (
  request: WorkflowRequestShape,
): WorkflowStage | null => {
  const stage = getWorkflowStage(request);
  return isWorkflowStage(stage) ? stage : null;
};

export const getStageAssignee = (
  request: WorkflowRequestShape,
  stage: WorkflowStage,
): string => normalizeUsername(request.confirmations?.[stage]);

export const isAwaiting = (
  request: WorkflowRequestShape & { cancelledAt?: unknown },
  username: string,
): boolean => {
  if (request.cancelledAt) return false;
  if (request.status && request.status !== "active") return false;
  const stage = getCurrentStage(request);
  if (!stage) return false;
  const assignee = getStageAssignee(request, stage);
  return Boolean(assignee) && assignee === normalizeUsername(username);
};

export const findStageDecision = (
  request: WorkflowRequestShape,
  stage: WorkflowStage,
): WorkflowHistoryEntry | null =>
  request.workflow?.history?.find((entry) => entry.stage === stage) ?? null;

export const isWorkflowUntouched = (request: WorkflowRequestShape): boolean =>
  !(request.workflow?.history?.length ?? 0) &&
  getWorkflowStage(request) === INITIAL_WORKFLOW_STAGE;

export type Withdrawal = {
  _id: string;
  kind: "cancel" | "delete";
  reason: string;
  reviewer: string | null;
  stage: WorkflowStage;
  at: string;
  actor?: string;
  approved?: boolean;
  decidedAt?: string;
};
