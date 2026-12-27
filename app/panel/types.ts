import type { PriceCurrency } from "../lib/price-currency";

export type PanelStatus = "active" | "completed" | "cancelled";

export type PanelUser = {
  username: string;
  joinedAt: string | null;
};

export type PanelStats = {
  total: number;
  active: number;
  completed: number;
  cancelled: number;
  totalQuantity: number;
  activeQuantity: number;
};

export type PanelRecentRequest = {
  _id: string;
  commodityDescription: string;
  requestUnit: string;
  quantity: number;
  priceRange: string;
  priceCurrency?: PriceCurrency;
  status: PanelStatus;
  createdAt?: string | null;
};

export type PanelActivityBucket = {
  month: string;
  monthStart: string;
  count: number;
};

export type PanelData = {
  user: PanelUser;
  stats: PanelStats;
  recent: PanelRecentRequest[];
  activity: PanelActivityBucket[];
};
