import type { OrderStatus } from "@/types";

export const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-sun-100 text-sun-600",
  CONFIRMED: "bg-brand-100 text-brand-800",
  PROCESSING: "bg-blue-100 text-blue-700",
  READY: "bg-emerald-100 text-emerald-700",
  DELIVERED: "bg-sun-500 text-white",
  CANCELLED: "bg-red-100 text-red-700",
};

export const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["READY"],
  READY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};
