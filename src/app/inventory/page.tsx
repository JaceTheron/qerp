import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { getInventorySummary } from "@/lib/queries";
import { formatNumber } from "@/lib/utils";
import { ITEM_TYPE_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const items = await getInventorySummary();
  const components = items.filter((i) => i.type !== "ASSEMBLY");
  const assemblies = items.filter((i) => i.type === "ASSEMBLY");

  return (
    <div>
      <PageHeader
        title="Inventory & Lots"
        description="Single-use components, raw materials and finished assemblies with lot-level traceability."
      />

      <Card className="mb-6">
        <div className="border-b border-gray-100 px-5 py-3 text-sm font-semibold text-gray-900">
          Components & Raw Materials
        </div>
        <Table>
          <THead>
            <TR>
              <TH>SKU</TH>
              <TH>Name</TH>
              <TH>Category</TH>
              <TH>Type</TH>
              <TH className="text-right">On Hand</TH>
              <TH className="text-right">Quarantine</TH>
              <TH className="text-right">Reorder Pt</TH>
              <TH>Attributes</TH>
            </TR>
          </THead>
          <TBody>
            {components.map((item) => (
              <TR key={item.id}>
                <TD className="font-mono text-xs">
                  <Link
                    href={`/inventory/${item.id}`}
                    className="text-brand-600 hover:underline"
                  >
                    {item.sku}
                  </Link>
                </TD>
                <TD>{item.name}</TD>
                <TD>{item.category ?? "—"}</TD>
                <TD>
                  <Badge>{ITEM_TYPE_LABELS[item.type] ?? item.type}</Badge>
                </TD>
                <TD
                  className={`text-right font-medium ${
                    item.lowStock ? "text-red-600" : "text-gray-900"
                  }`}
                >
                  {formatNumber(item.onHand)} {item.uom}
                </TD>
                <TD className="text-right text-amber-600">
                  {item.quarantined ? formatNumber(item.quarantined) : "—"}
                </TD>
                <TD className="text-right text-gray-500">
                  {formatNumber(item.reorderPoint)}
                </TD>
                <TD>
                  <div className="flex flex-wrap gap-1">
                    {item.singleUse ? <Badge>Single-use</Badge> : null}
                    {item.sterile ? (
                      <Badge status="AVAILABLE">Sterile</Badge>
                    ) : null}
                    {item.lowStock ? (
                      <Badge status="REJECTED">Low stock</Badge>
                    ) : null}
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      <Card>
        <div className="border-b border-gray-100 px-5 py-3 text-sm font-semibold text-gray-900">
          Finished Assemblies
        </div>
        <Table>
          <THead>
            <TR>
              <TH>SKU</TH>
              <TH>Name</TH>
              <TH>Sterilization</TH>
              <TH className="text-right">On Hand</TH>
              <TH className="text-right">Reorder Pt</TH>
              <TH>Attributes</TH>
            </TR>
          </THead>
          <TBody>
            {assemblies.map((item) => (
              <TR key={item.id}>
                <TD className="font-mono text-xs">
                  <Link
                    href={`/inventory/${item.id}`}
                    className="text-brand-600 hover:underline"
                  >
                    {item.sku}
                  </Link>
                </TD>
                <TD>{item.name}</TD>
                <TD>{item.sterilizationMethod ?? "—"}</TD>
                <TD
                  className={`text-right font-medium ${
                    item.lowStock ? "text-red-600" : "text-gray-900"
                  }`}
                >
                  {formatNumber(item.onHand)} {item.uom}
                </TD>
                <TD className="text-right text-gray-500">
                  {formatNumber(item.reorderPoint)}
                </TD>
                <TD>
                  <div className="flex flex-wrap gap-1">
                    {item.sterile ? (
                      <Badge status="AVAILABLE">Sterile</Badge>
                    ) : null}
                    {item.lowStock ? (
                      <Badge status="REJECTED">Low stock</Badge>
                    ) : null}
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
    </div>
  );
}
