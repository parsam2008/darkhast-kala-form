import type { WorkflowHistoryEntry } from "../lib/workflow";

export type PanelWorkflowRequest = {
  _id: string;
  commodityDescription: string;
  requestUnit: string;
  requestDate: string | null;
  quantity: number;
  priceRange: string;
  commodityUsage: string;
  productLink: string;
  emallsProductLink: string;
  additionalDetails: string;
  confirmations: Record<string, string>;
  status: "active" | "completed" | "cancelled" | "rejected";
  createdAt: string | null;
  updatedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  owner: { username: string | null };
  workflow: {
    stage: string | null;
    history: WorkflowHistoryEntry[];
  };
};

export type WorkflowPayload = {
  currentUsername?: string;
  inbox: PanelWorkflowRequest[];
  done: PanelWorkflowRequest[];
};

export type WorkflowMode = "inbox" | "done";
