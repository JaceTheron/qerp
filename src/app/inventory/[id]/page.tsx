import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { prisma } from "@/lib/db";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils";
import { ITEM_TYPE_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function ItemDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const item = await prisma.item.findUnique({
    where: { id: params.id },
    include: {
      preferredSupplier: true,
      lots: {
        include: { producedByWorkOrder: true },
        orderBy: { receivedDate: "desc" },
      },
      bomLines: { include: { component: true }, orderBy: { position: "asc" } },
      usedInBomLines: { include: { parent: true } },
    },
  });

  if (!item) notFound();

  return (
    <div>
      <PageHeader
        title={item.name}
        description={`${item.sku} · ${ITEM_TYPE_LABELS[item.type] ?? item.type}`}
        action={
          <Link
            href="/inventory"
            className="text-sm font-medium text-brand-600 hover:underline"
          >
            ← Inventory
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="Attributes" />
          <CardBody className="space-y-2 text-sm">
            <Row label="Category" value={item.category ?? "—"} />
            <Row label="UOM" value={item.uom} />
            <Row
              label="Single-use"
              value={item.singleUse ? "Yes" : "No"}
            />
            <Row label="Sterile" value={item.sterile ? "Yes" : "No"} />
            <Row
              label="Sterilization"
              value={item.sterilizationMethod ?? "—"}
            />
            <Row
              label="GMP controlled"
              value={item.gmpControlled ? "Yes" : "No"}
            />
            <Row
              label="Shelf life"
              value={item.shelfLifeDays ? `${item.shelfLifeDays} days` : "—"}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Planning" />
          <CardBody className="space-y-2 text-sm">
            <Row label="Reorder point" value={formatNumber(item.reorderPoint)} />
            <Row
              label="Standard cost"
              value={formatMoney(item.standardCost)}
            />
            <Row
              label="Preferred supplier"
              value={item.preferredSupplier?.name ?? "—"}
            />
            <Row
              label="Status"
              value={item.active ? "Active" : "Inactive"}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Description" />
          <CardBody className="text-sm text-gray-600">
            {item.description ?? "No description."}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="Lots" subtitle="Lot-level inventory & genealogy" />
        <Table>
          <THead>
            <TR>
              <TH>Lot #</TH>
              <TH className="text-right">Qty</TH>
              <TH>Status</TH>
              <TH>Location</TH>
              <TH>Supplier Lot</TH>
              <TH>Produced By</TH>
              <TH>Expiry</TH>
            </TR>
          </THead>
          <TBody>
            {item.lots.map((lot) => (
              <TR key={lot.id}>
                <TD className="font-mono text-xs">{lot.lotNumber}</TD>
                <TD className="text-right">{formatNumber(lot.quantity)}</TD>
                <TD>
                  <StatusBadge status={lot.status} />
                </TD>
                <TD>{lot.location ?? "—"}</TD>
                <TD className="font-mono text-xs">{lot.supplierLot ?? "—"}</TD>
                <TD>
                  {lot.producedByWorkOrder ? (
                    <Link
                      href={`/work-orders/${lot.producedByWorkOrder.id}`}
                      className="text-brand-600 hover:underline"
                    >
                      {lot.producedByWorkOrder.number}
                    </Link>
                  ) : (
                    "—"
                  )}
                </TD>
                <TD>{formatDate(lot.expiryDate)}</TD>
              </TR>
            ))}
            {item.lots.length === 0 ? (
              <TR>
                <TD className="text-gray-400">No lots on record.</TD>
              </TR>
            ) : null}
          </TBody>
        </Table>
      </Card>

      {item.bomLines.length > 0 ? (
        <Card className="mt-6">
          <CardHeader
            title="Bill of Materials"
            subtitle="Components consumed per unit"
          />
          <Table>
            <THead>
              <TR>
                <TH>#</TH>
                <TH>Component</TH>
                <TH>SKU</TH>
                <TH className="text-right">Qty / unit</TH>
              </TR>
            </THead>
            <TBody>
              {item.bomLines.map((line) => (
                <TR key={line.id}>
                  <TD>{line.position}</TD>
                  <TD>
                    <Link
                      href={`/inventory/${line.component.id}`}
                      className="text-brand-600 hover:underline"
                    >
                      {line.component.name}
                    </Link>
                  </TD>
                  <TD className="font-mono text-xs">{line.component.sku}</TD>
                  <TD className="text-right">
                    {formatNumber(line.quantity)} {line.component.uom}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
      ) : null}

      {item.usedInBomLines.length > 0 ? (
        <Card className="mt-6">
          <CardHeader
            title="Where Used"
            subtitle="Assemblies that consume this item"
          />
          <CardBody className="flex flex-wrap gap-2">
            {item.usedInBomLines.map((line) => (
              <Link key={line.id} href={`/inventory/${line.parent.id}`}>
                <Badge className="hover:bg-brand-50">
                  {line.parent.name} ({formatNumber(line.quantity)})
                </Badge>
              </Link>
            ))}
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value}</span>
    </div>
  );
}
