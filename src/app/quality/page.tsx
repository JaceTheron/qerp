import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { StatusBadge } from "@/components/ui/Badge";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function QualityPage() {
  const batches = await prisma.batchRecord.findMany({
    include: {
      workOrder: { include: { item: true } },
      lot: true,
      checks: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader
        title="Quality & Batch Records"
        description="Device history / batch records, QC results and lot disposition with full audit trail."
      />
      <Card>
        <Table>
          <THead>
            <TR>
              <TH>Batch #</TH>
              <TH>Product</TH>
              <TH>Lot</TH>
              <TH>Checks</TH>
              <TH>Disposition</TH>
              <TH>Reviewed</TH>
            </TR>
          </THead>
          <TBody>
            {batches.map((br) => {
              const passed = br.checks.filter((c) => c.outcome === "PASS").length;
              return (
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
                  <TD className="font-mono text-xs">
                    {br.lot?.lotNumber ?? "—"}
                  </TD>
                  <TD>
                    {passed}/{br.checks.length} passed
                  </TD>
                  <TD>
                    <StatusBadge status={br.disposition} />
                  </TD>
                  <TD>{formatDate(br.reviewedAt)}</TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      </Card>
    </div>
  );
}
