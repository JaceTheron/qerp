import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { prisma } from "@/lib/db";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProcurementPage() {
  const [purchaseOrders, suppliers] = await Promise.all([
    prisma.purchaseOrder.findMany({
      include: { supplier: true, lines: { include: { item: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.supplier.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader
        title="Procurement"
        description="Purchase orders and approved vendor list for single-use components."
      />

      <Card className="mb-6">
        <CardHeader title="Purchase Orders" />
        <Table>
          <THead>
            <TR>
              <TH>PO #</TH>
              <TH>Supplier</TH>
              <TH>Lines</TH>
              <TH>Status</TH>
              <TH className="text-right">Value</TH>
              <TH>Expected</TH>
            </TR>
          </THead>
          <TBody>
            {purchaseOrders.map((po) => {
              const value = po.lines.reduce(
                (s, l) => s + l.quantity * l.unitPrice,
                0,
              );
              return (
                <TR key={po.id}>
                  <TD className="font-medium">{po.number}</TD>
                  <TD>{po.supplier.name}</TD>
                  <TD>
                    <div className="space-y-0.5 text-xs text-gray-500">
                      {po.lines.map((l) => (
                        <div key={l.id}>
                          {l.item.name} — {formatNumber(l.received)}/
                          {formatNumber(l.quantity)}
                        </div>
                      ))}
                    </div>
                  </TD>
                  <TD>
                    <StatusBadge status={po.status} />
                  </TD>
                  <TD className="text-right">{formatMoney(value)}</TD>
                  <TD>{formatDate(po.expectedDate)}</TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      </Card>

      <Card>
        <CardHeader title="Suppliers (Approved Vendor List)" />
        <Table>
          <THead>
            <TR>
              <TH>Code</TH>
              <TH>Name</TH>
              <TH>Location</TH>
              <TH>Rating</TH>
              <TH>Status</TH>
            </TR>
          </THead>
          <TBody>
            {suppliers.map((s) => (
              <TR key={s.id}>
                <TD className="font-mono text-xs">{s.code}</TD>
                <TD>{s.name}</TD>
                <TD className="text-gray-500">{s.address ?? "—"}</TD>
                <TD>
                  <Badge>{s.qualityRating ?? "—"}</Badge>
                </TD>
                <TD>
                  <Badge status={s.approved ? "AVAILABLE" : "PENDING"}>
                    {s.approved ? "Approved" : "Pending qual"}
                  </Badge>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
    </div>
  );
}
