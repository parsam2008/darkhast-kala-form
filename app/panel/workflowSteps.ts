import {
  findStageDecision,
  getCurrentStage,
  STAGE_COPY,
  WORKFLOW_STAGES,
  type WorkflowDecision,
  type WorkflowHistoryEntry,
  type WorkflowStage,
} from "../lib/workflow";
import type { PanelWorkflowRequest } from "./workflowTypes";

export type WorkflowStepState = "done" | "current" | "pending" | "rejected";

export type WorkflowStep = {
  key: string;
  title: string;
  detail: string;
  state: WorkflowStepState;
  at: string | null;
};

export const buildWorkflowSteps = (
  request: PanelWorkflowRequest,
): WorkflowStep[] => {
  const requester =
    request.confirmations?.requester || request.owner?.username || "—";
  const currentStage = getCurrentStage(request);
  const steps: WorkflowStep[] = [
    {
      key: "submitted",
      title: "ثبت درخواست",
      detail: `درخواست‌کننده: ${requester}`,
      state: "done",
      at: request.createdAt,
    },
  ];

  for (const stage of WORKFLOW_STAGES) {
    const decision = findStageDecision(request, stage);
    const assignee = request.confirmations?.[stage] || "—";
    const title = STAGE_COPY[stage].role;

    if (decision) {
      steps.push({
        key: stage,
        title,
        detail:
          decision.decision === "approved"
            ? `تأیید توسط ${decision.actor}`
            : `رد توسط ${decision.actor}`,
        state: decision.decision === "approved" ? "done" : "rejected",
        at: decision.at,
      });
    } else if (currentStage === stage) {
      steps.push({
        key: stage,
        title,
        detail: `در انتظار اقدام ${assignee}`,
        state: "current",
        at: null,
      });
    } else {
      steps.push({
        key: stage,
        title,
        detail: `مسئول: ${assignee}`,
        state: "pending",
        at: null,
      });
    }
  }

  return steps;
};

export type MyWorkflowDecision = {
  stage: WorkflowStage;
  decision: WorkflowDecision;
  at: string | null;
};

export const getMyLastDecision = (
  request: PanelWorkflowRequest,
  username: string,
): MyWorkflowDecision | null => {
  const normalized = username.trim().toLowerCase();
  const history: WorkflowHistoryEntry[] = request.workflow?.history ?? [];
  for (let index = history.length - 1; index >= 0; index -= 1) {
    const entry = history[index];
    if (entry.actor?.trim().toLowerCase() === normalized) {
      return { stage: entry.stage, decision: entry.decision, at: entry.at };
    }
  }
  return null;
};
