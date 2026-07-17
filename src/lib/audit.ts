import { prisma } from "./db";

/**
 * Record an entry in the compliance audit trail (21 CFR Part 11 flavor).
 * Every state change in the app should be logged for traceability.
 */
export async function recordAudit(params: {
  actor?: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
}) {
  return prisma.auditLog.create({
    data: {
      actor: params.actor ?? "operator",
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      summary: params.summary,
    },
  });
}
