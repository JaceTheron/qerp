import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const ACTION_COLOR: Record<string, string> = {
  CREATE: "AVAILABLE",
  DISPOSITION: "IN_REVIEW",
  STATUS_CHANGE: "PLANNED",
  UPDATE: "DRAFT",
  DELETE: "REJECTED",
};

export default async function AuditPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div>
      <PageHeader
        title="Audit Trail"
        description="Immutable, time-stamped record of every state change (21 CFR Part 11 flavor)."
      />
      <Card>
        <Table>
          <THead>
            <TR>
              <TH>Timestamp</TH>
              <TH>Actor</TH>
              <TH>Action</TH>
              <TH>Entity</TH>
              <TH>Summary</TH>
            </TR>
          </THead>
          <TBody>
            {logs.map((log) => (
              <TR key={log.id}>
                <TD className="whitespace-nowrap text-xs text-gray-500">
                  {log.createdAt.toLocaleString("en-US")}
                </TD>
                <TD className="font-medium">{log.actor}</TD>
                <TD>
                  <Badge status={ACTION_COLOR[log.action]}>{log.action}</Badge>
                </TD>
                <TD className="text-gray-500">{log.entityType}</TD>
                <TD>{log.summary}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
    </div>
  );
}
