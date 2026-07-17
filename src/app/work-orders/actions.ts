"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { recordAudit } from "@/lib/audit";
import { WORK_ORDER_STATUSES, type WorkOrderStatus } from "@/lib/constants";

export async function advanceWorkOrder(formData: FormData) {
  const id = String(formData.get("id"));
  const nextStatus = String(formData.get("status")) as WorkOrderStatus;

  if (!WORK_ORDER_STATUSES.includes(nextStatus)) return;

  const wo = await prisma.workOrder.findUnique({ where: { id } });
  if (!wo) return;

  const data: {
    status: WorkOrderStatus;
    startedAt?: Date;
    completedAt?: Date;
  } = { status: nextStatus };

  if (nextStatus === "IN_PROGRESS" && !wo.startedAt) data.startedAt = new Date();
  if (nextStatus === "COMPLETED") data.completedAt = new Date();

  await prisma.workOrder.update({ where: { id }, data });

  await recordAudit({
    actor: "production.lead",
    action: "STATUS_CHANGE",
    entityType: "WorkOrder",
    entityId: id,
    summary: `${wo.number} moved ${wo.status} → ${nextStatus}.`,
  });

  revalidatePath(`/work-orders/${id}`);
  revalidatePath("/work-orders");
  revalidatePath("/");
}
