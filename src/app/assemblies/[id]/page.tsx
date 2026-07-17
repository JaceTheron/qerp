import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { prisma } from "@/lib/db";
import { getInventorySummary } from "@/lib/queries";
import { formatMoney, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AssemblyDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const assembly = await prisma.item.findUnique({
    where: { id: params.id },
    include: {
      bomLines: {
        include: { component: true },
        orderBy: { position: "asc" },
      },
    },
  });

  if (!assembly) notFound();

  const inventory = await getInventorySummary();
  const onHandBySku = new Map(inventory.map((i) => [i.id, i.onHand]));

  // How many finished units can be built from components on hand?
  const buildable = assembly.bomLines.reduce((min, line) => {
    const onHand = onHandBySku.get(line.componentId) ?? 0;
    const possible = line.quantity > 0 ? Math.floor(onHand / line.quantity) : 0;
    return Math.min(min, possible);
  }, Number.POSITIVE_INFINITY);
  const maxBuild = assembly.bomLines.length ? buildable : 0;

  const rolledCost = assembly.bomLines.reduce((sum, line) => {
    const comp = inventory.find((i) => i.id === line.componentId);
    return sum + (comp?.standardCost ?? 0) * line.quantity;
  }, 0);

  return (
    <div>
      <PageHeader
        title={assembly.name}
        description={`${assembly.sku} · Bill of Materials`}
        action={
          <Link
            href="/assemblies"
            className="text-sm font-medium text-brand-600 hover:underline"
          >
            ← Assemblies
          </Link>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MiniStat label="BOM Lines" value={formatNumber(assembly.bomLines.length)} />
        <MiniStat
          label="Buildable Now"
          value={formatNumber(maxBuild)}
          hint="From on-hand components"
        />
        <MiniStat label="Rolled-up Cost" value={formatMoney(rolledCost)} />
        <MiniStat label="Std Cost" value={formatMoney(assembly.standardCost)} />
      </div>

      <Card>
        <CardHeader
          title="Bill of Materials"
          subtitle="Component availability drives buildable quantity"
        />
        <Table>
          <THead>
            <TR>
              <TH>#</TH>
              <TH>Component</TH>
              <TH>SKU</TH>
              <TH className="text-right">Qty / unit</TH>
              <TH className="text-right">On Hand</TH>
              <TH>Availability</TH>
            </TR>
          </THead>
          <TBody>
            {assembly.bomLines.map((line) => {
              const onHand = onHandBySku.get(line.componentId) ?? 0;
              const ok = onHand >= line.quantity;
              return (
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
                  <TD className="text-right">{formatNumber(onHand)}</TD>
                  <TD>
                    {ok ? (
                      <Badge status="AVAILABLE">In stock</Badge>
                    ) : (
                      <Badge status="REJECTED">Short</Badge>
                    )}
                  </TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      </Card>
    </div>
  );
}

function MiniStat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-gray-900">{value}</p>
      {hint ? <p className="text-xs text-gray-400">{hint}</p> : null}
    </div>
  );
}
