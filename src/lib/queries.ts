import { prisma } from "./db";

// On-hand quantity for an item = sum of AVAILABLE + RELEASED lots.
const IN_STOCK_STATUSES = ["AVAILABLE", "RELEASED"];

export async function getInventorySummary() {
  const items = await prisma.item.findMany({
    include: {
      lots: true,
      preferredSupplier: true,
    },
    orderBy: [{ type: "asc" }, { name: "asc" }],
  });

  return items.map((item) => {
    const onHand = item.lots
      .filter((l) => IN_STOCK_STATUSES.includes(l.status))
      .reduce((sum, l) => sum + l.quantity, 0);
    const quarantined = item.lots
      .filter((l) => l.status === "QUARANTINE" || l.status === "ON_HOLD")
      .reduce((sum, l) => sum + l.quantity, 0);
    return {
      ...item,
      onHand,
      quarantined,
      lowStock: onHand < item.reorderPoint,
    };
  });
}

export async function getDashboardMetrics() {
  const [
    openWorkOrders,
    inProgressWorkOrders,
    pendingBatchRecords,
    quarantineLots,
    openPurchaseOrders,
    openSalesOrders,
    inventory,
  ] = await Promise.all([
    prisma.workOrder.count({
      where: { status: { in: ["DRAFT", "PLANNED", "RELEASED", "IN_PROGRESS"] } },
    }),
    prisma.workOrder.count({ where: { status: "IN_PROGRESS" } }),
    prisma.batchRecord.count({
      where: { disposition: { in: ["OPEN", "IN_REVIEW", "ON_HOLD"] } },
    }),
    prisma.lot.count({ where: { status: { in: ["QUARANTINE", "ON_HOLD"] } } }),
    prisma.purchaseOrder.count({
      where: { status: { in: ["DRAFT", "ISSUED", "PARTIALLY_RECEIVED"] } },
    }),
    prisma.salesOrder.count({
      where: { status: { in: ["DRAFT", "CONFIRMED", "IN_PRODUCTION"] } },
    }),
    getInventorySummary(),
  ]);

  const lowStock = inventory.filter((i) => i.lowStock);

  return {
    openWorkOrders,
    inProgressWorkOrders,
    pendingBatchRecords,
    quarantineLots,
    openPurchaseOrders,
    openSalesOrders,
    lowStockCount: lowStock.length,
    lowStockItems: lowStock,
  };
}
