import type { WorkflowHistoryEntry } from "../lib/workflow";
import type { PriceCurrency } from "../lib/price-currency";

export type PanelWorkflowRequest = {
  _id: string;
  withdrawal?:import("../lib/workflow").Withdrawal|null;
  withdrawalHistory?:import("../lib/workflow").Withdrawal[];
  commodityDescription: string;
  requestUnit: string;
  requestDate: string | null;
  quantity: number;
  priceRange: string;
  priceCurrency?: PriceCurrency;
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
