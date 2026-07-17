import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { prisma } from "@/lib/db";
import { formatMoney, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AssembliesPage() {
  const assemblies = await prisma.item.findMany({
    where: { type: { in: ["ASSEMBLY", "SUBASSEMBLY"] } },
    include: { bomLines: true },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <PageHeader
        title="Assemblies & Bill of Materials"
        description="Configured single-use assemblies and their component structure."
      />
      <Card>
        <Table>
          <THead>
            <TR>
              <TH>SKU</TH>
              <TH>Assembly</TH>
              <TH>Category</TH>
              <TH>Sterilization</TH>
              <TH className="text-right">BOM Lines</TH>
              <TH className="text-right">Std Cost</TH>
            </TR>
          </THead>
          <TBody>
            {assemblies.map((a) => (
              <TR key={a.id}>
                <TD className="font-mono text-xs">{a.sku}</TD>
                <TD>
                  <Link
                    href={`/assemblies/${a.id}`}
                    className="font-medium text-brand-600 hover:underline"
                  >
                    {a.name}
                  </Link>
                </TD>
                <TD>{a.category ?? "—"}</TD>
                <TD>
                  {a.sterile ? (
                    <Badge status="AVAILABLE">
                      {a.sterilizationMethod ?? "Sterile"}
                    </Badge>
                  ) : (
                    <Badge>Non-sterile</Badge>
                  )}
                </TD>
                <TD className="text-right">{formatNumber(a.bomLines.length)}</TD>
                <TD className="text-right">{formatMoney(a.standardCost)}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
    </div>
  );
}
