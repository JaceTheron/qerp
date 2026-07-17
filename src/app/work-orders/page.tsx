import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { prisma } from "@/lib/db";
import { formatDate, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function WorkOrdersPage() {
  const workOrders = await prisma.workOrder.findMany({
    include: { item: true, batchRecord: true },
    orderBy: [{ createdAt: "desc" }],
  });

  return (
    <div>
      <PageHeader
        title="Work Orders"
        description="Production of single-use assemblies with component consumption and lot genealogy."
      />
      <Card>
        <Table>
          <THead>
            <TR>
              <TH>Number</TH>
              <TH>Assembly</TH>
              <TH className="text-right">Qty</TH>
              <TH>Priority</TH>
              <TH>Status</TH>
              <TH>Batch Record</TH>
              <TH>Due</TH>
            </TR>
          </THead>
          <TBody>
            {workOrders.map((wo) => (
              <TR key={wo.id}>
                <TD>
                  <Link
                    href={`/work-orders/${wo.id}`}
                    className="font-medium text-brand-600 hover:underline"
                  >
                    {wo.number}
                  </Link>
                </TD>
                <TD>{wo.item.name}</TD>
                <TD className="text-right">{formatNumber(wo.quantity)}</TD>
                <TD>
                  <Badge
                    status={wo.priority === "HIGH" ? "REJECTED" : undefined}
                  >
                    {wo.priority}
                  </Badge>
                </TD>
                <TD>
                  <StatusBadge status={wo.status} />
                </TD>
                <TD>
                  {wo.batchRecord ? (
                    <Link
                      href={`/quality/${wo.batchRecord.id}`}
                      className="text-brand-600 hover:underline"
                    >
                      {wo.batchRecord.number}
                    </Link>
                  ) : (
                    "—"
                  )}
                </TD>
                <TD>{formatDate(wo.dueDate)}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
    </div>
  );
}
