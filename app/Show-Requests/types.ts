import type { WorkflowStage } from "../lib/workflow";
import type { PriceCurrency } from "../lib/price-currency";

export type RequestStatus = "active" | "cancelled" | "completed" | "rejected";

export type RequestView = "active" | "history";

export type RequestFields = {
  _id: string;
  requestUnit: string;
  requestDate: string;
  commodityDescription: string;
  quantity: number;
  priceRange: string;
  priceCurrency?: PriceCurrency;
  commodityUsage: string;
  productLink?: string;
  emallsProductLink?: string;
  additionalDetails: string;
  confirmations: Record<string, string>;
  createdAt?: string;
  completedAt?: string | null;
  status?: RequestStatus;
  cancelledAt?: string | null;
  workflow?: { stage?: string | null; history?: { stage: WorkflowStage; actor: string; decision: "approved" | "rejected"; at: string; reason?: string }[] };
};

export type PageItem = number | "ellipsis-start" | "ellipsis-end";
