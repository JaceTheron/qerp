// Centralized status/type vocabularies (SQLite has no native enums).

export const ITEM_TYPES = [
  "COMPONENT",
  "RAW_MATERIAL",
  "SUBASSEMBLY",
  "ASSEMBLY",
  "CONSUMABLE",
] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

export const ITEM_TYPE_LABELS: Record<string, string> = {
  COMPONENT: "Component",
  RAW_MATERIAL: "Raw Material",
  SUBASSEMBLY: "Sub-assembly",
  ASSEMBLY: "Assembly",
  CONSUMABLE: "Consumable",
};

export const UOMS = ["EA", "M", "KG", "L", "ROLL", "SET"] as const;

export const STERILIZATION_METHODS = [
  "NONE",
  "GAMMA",
  "AUTOCLAVE",
  "EO",
] as const;

export const LOT_STATUSES = [
  "QUARANTINE",
  "AVAILABLE",
  "RELEASED",
  "ON_HOLD",
  "REJECTED",
  "CONSUMED",
] as const;
export type LotStatus = (typeof LOT_STATUSES)[number];

export const WORK_ORDER_STATUSES = [
  "DRAFT",
  "PLANNED",
  "RELEASED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const;
export type WorkOrderStatus = (typeof WORK_ORDER_STATUSES)[number];

export const DISPOSITIONS = [
  "OPEN",
  "IN_REVIEW",
  "RELEASED",
  "REJECTED",
  "ON_HOLD",
] as const;
export type Disposition = (typeof DISPOSITIONS)[number];

export const PO_STATUSES = [
  "DRAFT",
  "ISSUED",
  "PARTIALLY_RECEIVED",
  "RECEIVED",
  "CANCELLED",
] as const;

export const SO_STATUSES = [
  "DRAFT",
  "CONFIRMED",
  "IN_PRODUCTION",
  "SHIPPED",
  "CANCELLED",
] as const;

export const QC_OUTCOMES = ["PENDING", "PASS", "FAIL"] as const;

// Tailwind badge color mapping by status token.
export const STATUS_COLORS: Record<string, string> = {
  // positive / released
  AVAILABLE: "bg-green-100 text-green-800 border-green-200",
  RELEASED: "bg-green-100 text-green-800 border-green-200",
  COMPLETED: "bg-green-100 text-green-800 border-green-200",
  RECEIVED: "bg-green-100 text-green-800 border-green-200",
  SHIPPED: "bg-green-100 text-green-800 border-green-200",
  PASS: "bg-green-100 text-green-800 border-green-200",
  CONFIRMED: "bg-green-100 text-green-800 border-green-200",
  // in progress / neutral-blue
  IN_PROGRESS: "bg-blue-100 text-blue-800 border-blue-200",
  IN_PRODUCTION: "bg-blue-100 text-blue-800 border-blue-200",
  RELEASED_WO: "bg-blue-100 text-blue-800 border-blue-200",
  ISSUED: "bg-blue-100 text-blue-800 border-blue-200",
  IN_REVIEW: "bg-blue-100 text-blue-800 border-blue-200",
  PARTIALLY_RECEIVED: "bg-blue-100 text-blue-800 border-blue-200",
  // pending / caution
  QUARANTINE: "bg-amber-100 text-amber-800 border-amber-200",
  ON_HOLD: "bg-amber-100 text-amber-800 border-amber-200",
  PLANNED: "bg-amber-100 text-amber-800 border-amber-200",
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  OPEN: "bg-amber-100 text-amber-800 border-amber-200",
  // negative
  REJECTED: "bg-red-100 text-red-800 border-red-200",
  FAIL: "bg-red-100 text-red-800 border-red-200",
  CANCELLED: "bg-red-100 text-red-800 border-red-200",
  // muted
  DRAFT: "bg-gray-100 text-gray-700 border-gray-200",
  CONSUMED: "bg-gray-100 text-gray-700 border-gray-200",
};

export function statusColor(status: string): string {
  return STATUS_COLORS[status] ?? "bg-gray-100 text-gray-700 border-gray-200";
}
