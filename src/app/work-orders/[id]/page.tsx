import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { StatusBadge } from "@/components/ui/Badge";
import { prisma } from "@/lib/db";
import { formatDate, formatNumber } from "@/lib/utils";
import { WORK_ORDER_STATUSES } from "@/lib/constants";
import { advanceWorkOrder } from "../actions";

export const dynamic = "force-dynamic";

const NEXT_STATUS: Record<string, string | null> = {
  DRAFT: "PLANNED",
  PLANNED: "RELEASED",
  RELEASED: "IN_PROGRESS",
  IN_PROGRESS: "COMPLETED",
  COMPLETED: null,
  CANCELLED: null,
};

export default async function WorkOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const wo = await prisma.workOrder.findUnique({
    where: { id: params.id },
    include: {
      item: true,
      outputLots: true,
      batchRecord: { include: { checks: true } },
      consumptions: {
        include: { lot: { include: { item: true } } },
      },
    },
  });

  if (!wo) notFound();

  const next = NEXT_STATUS[wo.status];

  return (
    <div>
      <PageHeader
        title={`${wo.number} — ${wo.item.name}`}
        description={`Build qty ${formatNumber(wo.quantity)} · priority ${wo.priority}`}
        action={
          <Link
            href="/work-orders"
            className="text-sm font-medium text-brand-600 hover:underline"
          >
            ← Work Orders
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Status & Routing" />
          <CardBody>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {WORK_ORDER_STATUSES.filter((s) => s !== "CANCELLED").map(
                (s, i, arr) => (
                  <div key={s} className="flex items-center gap-2">
                    <StatusBadge status={s} />
                    {i < arr.length - 1 ? (
                      <span className="text-gray-300">→</span>
                    ) : null}
                  </div>
                ),
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">Current:</span>
              <StatusBadge status={wo.status} />
              {next ? (
                <form action={advanceWorkOrder}>
                  <input type="hidden" name="id" value={wo.id} />
                  <input type="hidden" name="status" value={next} />
                  <button
                    type="submit"
                    className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
                  >
                    Advance to {next.replace(/_/g, " ")}
                  </button>
                </form>
              ) : null}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Details" />
          <CardBody className="space-y-2 text-sm">
            <Row label="Due date" value={formatDate(wo.dueDate)} />
            <Row label="Started" value={formatDate(wo.startedAt)} />
            <Row label="Completed" value={formatDate(wo.completedAt)} />
            <Row
              label="Batch record"
              value={
                wo.batchRecord ? (
                  <Link
                    href={`/quality/${wo.batchRecord.id}`}
                    className="text-brand-600 hover:underline"
                  >
                    {wo.batchRecord.number}
                  </Link>
                ) : (
                  "—"
                )
              }
            />
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Component Consumption (Genealogy)"
          subtitle="Input lots consumed to build this order"
        />
        <Table>
          <THead>
            <TR>
              <TH>Component</TH>
              <TH>Lot #</TH>
              <TH>Status</TH>
              <TH className="text-right">Qty Consumed</TH>
            </TR>
          </THead>
          <TBody>
            {wo.consumptions.map((c) => (
              <TR key={c.id}>
                <TD>
                  <Link
                    href={`/inventory/${c.lot.item.id}`}
                    className="text-brand-600 hover:underline"
                  >
                    {c.lot.item.name}
                  </Link>
                </TD>
                <TD className="font-mono text-xs">{c.lot.lotNumber}</TD>
                <TD>
                  <StatusBadge status={c.lot.status} />
                </TD>
                <TD className="text-right">{formatNumber(c.quantity)}</TD>
              </TR>
            ))}
            {wo.consumptions.length === 0 ? (
              <TR>
                <TD className="text-gray-400">No components consumed yet.</TD>
              </TR>
            ) : null}
          </TBody>
        </Table>
      </Card>

      <Card className="mt-6">
        <CardHeader title="Output Lots" subtitle="Finished goods produced" />
        <Table>
          <THead>
            <TR>
              <TH>Lot #</TH>
              <TH className="text-right">Qty</TH>
              <TH>Status</TH>
              <TH>Location</TH>
              <TH>Expiry</TH>
            </TR>
          </THead>
          <TBody>
            {wo.outputLots.map((lot) => (
              <TR key={lot.id}>
                <TD className="font-mono text-xs">{lot.lotNumber}</TD>
                <TD className="text-right">{formatNumber(lot.quantity)}</TD>
                <TD>
                  <StatusBadge status={lot.status} />
                </TD>
                <TD>{lot.location ?? "—"}</TD>
                <TD>{formatDate(lot.expiryDate)}</TD>
              </TR>
            ))}
            {wo.outputLots.length === 0 ? (
              <TR>
                <TD className="text-gray-400">No output lots yet.</TD>
              </TR>
            ) : null}
          </TBody>
        </Table>
      </Card>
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
