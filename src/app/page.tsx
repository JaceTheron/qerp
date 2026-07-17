import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Card, CardHeader } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { getDashboardMetrics } from "@/lib/queries";
import { prisma } from "@/lib/db";
import { formatDate, formatNumber } from "@/lib/utils";
import { ITEM_TYPE_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const metrics = await getDashboardMetrics();

  const [recentWorkOrders, pendingBatches] = await Promise.all([
    prisma.workOrder.findMany({
      include: { item: true },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.batchRecord.findMany({
      where: { disposition: { in: ["OPEN", "IN_REVIEW", "ON_HOLD"] } },
      include: { workOrder: { include: { item: true } }, lot: true },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <div>
      <PageHeader
        title="Operations Dashboard"
        description="Single-use component & assembly manufacturing — production, quality and supply chain at a glance."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Open Work Orders"
          value={metrics.openWorkOrders}
          sublabel={`${metrics.inProgressWorkOrders} in progress`}
          href="/work-orders"
        />
        <StatCard
          label="Batches Pending QA"
          value={metrics.pendingBatchRecords}
          sublabel="Awaiting disposition"
          href="/quality"
          accent="amber"
        />
        <StatCard
          label="Lots in Quarantine"
          value={metrics.quarantineLots}
          sublabel="On hold / QC pending"
          href="/inventory"
          accent="amber"
        />
        <StatCard
          label="Low-Stock Items"
          value={metrics.lowStockCount}
          sublabel="Below reorder point"
          href="/inventory"
          accent={metrics.lowStockCount > 0 ? "red" : "green"}
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Open Purchase Orders"
          value={metrics.openPurchaseOrders}
          href="/procurement"
        />
        <StatCard
          label="Open Sales Orders"
          value={metrics.openSalesOrders}
          href="/sales"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Recent Work Orders"
            action={
              <Link
                href="/work-orders"
                className="text-xs font-medium text-brand-600 hover:underline"
              >
                View all
              </Link>
            }
          />
          <Table>
            <THead>
              <TR>
                <TH>Number</TH>
                <TH>Assembly</TH>
                <TH>Qty</TH>
                <TH>Status</TH>
              </TR>
            </THead>
            <TBody>
              {recentWorkOrders.map((wo) => (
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
                  <TD>{formatNumber(wo.quantity)}</TD>
                  <TD>
                    <StatusBadge status={wo.status} />
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>

        <Card>
          <CardHeader
            title="Batches Awaiting Disposition"
            action={
              <Link
                href="/quality"
                className="text-xs font-medium text-brand-600 hover:underline"
              >
                View all
              </Link>
            }
          />
          <Table>
            <THead>
              <TR>
                <TH>Batch</TH>
                <TH>Product</TH>
                <TH>Disposition</TH>
              </TR>
            </THead>
            <TBody>
              {pendingBatches.map((br) => (
                <TR key={br.id}>
                  <TD>
                    <Link
                      href={`/quality/${br.id}`}
                      className="font-medium text-brand-600 hover:underline"
                    >
                      {br.number}
                    </Link>
                  </TD>
                  <TD>{br.workOrder?.item.name ?? "—"}</TD>
                  <TD>
                    <StatusBadge status={br.disposition} />
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
      </div>

      {metrics.lowStockItems.length > 0 ? (
        <Card className="mt-6">
          <CardHeader
            title="Reorder Alerts"
            subtitle="Components below reorder point"
          />
          <Table>
            <THead>
              <TR>
                <TH>SKU</TH>
                <TH>Item</TH>
                <TH>Type</TH>
                <TH>On Hand</TH>
                <TH>Reorder Point</TH>
              </TR>
            </THead>
            <TBody>
              {metrics.lowStockItems.map((item) => (
                <TR key={item.id}>
                  <TD className="font-mono text-xs">{item.sku}</TD>
                  <TD>{item.name}</TD>
                  <TD>
                    <Badge>{ITEM_TYPE_LABELS[item.type] ?? item.type}</Badge>
                  </TD>
                  <TD className="text-red-600">{formatNumber(item.onHand)}</TD>
                  <TD>{formatNumber(item.reorderPoint)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
      ) : null}

      <p className="mt-8 text-center text-xs text-gray-400">
        Reorder alerts and quarantine holds updated {formatDate(new Date())}
      </p>
    </div>
  );
}
