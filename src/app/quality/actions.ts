"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { recordAudit } from "@/lib/audit";
import { DISPOSITIONS, type Disposition } from "@/lib/constants";

// Disposition -> resulting lot status
const LOT_STATUS_FOR: Record<string, string> = {
  RELEASED: "RELEASED",
  REJECTED: "REJECTED",
  ON_HOLD: "ON_HOLD",
};

export async function setDisposition(formData: FormData) {
  const id = String(formData.get("id"));
  const disposition = String(formData.get("disposition")) as Disposition;
  const approvedBy = String(formData.get("approvedBy") || "qa.manager");

  if (!DISPOSITIONS.includes(disposition)) return;

  const br = await prisma.batchRecord.findUnique({ where: { id } });
  if (!br) return;

  await prisma.batchRecord.update({
    where: { id },
    data: {
      disposition,
      approvedBy: ["RELEASED", "REJECTED"].includes(disposition)
        ? approvedBy
        : br.approvedBy,
      reviewedBy: br.reviewedBy ?? "qa.reviewer",
      reviewedAt: new Date(),
    },
  });

  // Cascade disposition to the associated lot where applicable.
  const lotStatus = LOT_STATUS_FOR[disposition];
  if (br.lotId && lotStatus) {
    await prisma.lot.update({
      where: { id: br.lotId },
      data: { status: lotStatus },
    });
  }

  await recordAudit({
    actor: approvedBy,
    action: "DISPOSITION",
    entityType: "BatchRecord",
    entityId: id,
    summary: `${br.number} dispositioned ${disposition}.`,
  });

  revalidatePath(`/quality/${id}`);
  revalidatePath("/quality");
  revalidatePath("/");
}
