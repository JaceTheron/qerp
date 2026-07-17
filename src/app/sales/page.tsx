import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { StatusBadge } from "@/components/ui/Badge";
import { prisma } from "@/lib/db";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SalesPage() {
  const [salesOrders, customers] = await Promise.all([
    prisma.salesOrder.findMany({
      include: { customer: true, lines: { include: { item: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader
        title="Sales"
        description="Customer sales orders for single-use assemblies and components."
      />

      <Card className="mb-6">
        <CardHeader title="Sales Orders" />
        <Table>
          <THead>
            <TR>
              <TH>SO #</TH>
              <TH>Customer</TH>
              <TH>Lines</TH>
              <TH>Status</TH>
              <TH className="text-right">Value</TH>
              <TH>Required</TH>
            </TR>
          </THead>
          <TBody>
            {salesOrders.map((so) => {
              const value = so.lines.reduce(
                (s, l) => s + l.quantity * l.unitPrice,
                0,
              );
              return (
                <TR key={so.id}>
                  <TD className="font-medium">{so.number}</TD>
                  <TD>{so.customer.name}</TD>
                  <TD>
                    <div className="space-y-0.5 text-xs text-gray-500">
                      {so.lines.map((l) => (
                        <div key={l.id}>
                          {l.item.name} — {formatNumber(l.quantity)}{" "}
                          {l.item.uom}
                        </div>
                      ))}
                    </div>
                  </TD>
                  <TD>
                    <StatusBadge status={so.status} />
                  </TD>
                  <TD className="text-right">{formatMoney(value)}</TD>
                  <TD>{formatDate(so.requiredDate)}</TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      </Card>

      <Card>
        <CardHeader title="Customers" />
        <Table>
          <THead>
            <TR>
              <TH>Code</TH>
              <TH>Name</TH>
              <TH>Location</TH>
              <TH>Contact</TH>
            </TR>
          </THead>
          <TBody>
            {customers.map((c) => (
              <TR key={c.id}>
                <TD className="font-mono text-xs">{c.code}</TD>
                <TD>{c.name}</TD>
                <TD className="text-gray-500">{c.address ?? "—"}</TD>
                <TD className="text-gray-500">{c.contactEmail ?? "—"}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
    </div>
  );
}
