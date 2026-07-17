import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { StatusBadge } from "@/components/ui/Badge";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { setDisposition } from "../actions";

export const dynamic = "force-dynamic";

export default async function BatchRecordDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const br = await prisma.batchRecord.findUnique({
    where: { id: params.id },
    include: {
      workOrder: {
        include: {
          item: true,
          consumptions: { include: { lot: { include: { item: true } } } },
        },
      },
      lot: { include: { item: true } },
      checks: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!br) notFound();

  const allPassed =
    br.checks.length > 0 && br.checks.every((c) => c.outcome === "PASS");
  const anyPending = br.checks.some((c) => c.outcome === "PENDING");

  return (
    <div>
      <PageHeader
        title={`${br.number} — Batch Record`}
        description={br.workOrder?.item.name ?? "Batch record"}
        action={
          <Link
            href="/quality"
            className="text-sm font-medium text-brand-600 hover:underline"
          >
            ← Quality
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="QC Tests" subtitle="Acceptance criteria & results" />
          <Table>
            <THead>
              <TR>
                <TH>Test</TH>
                <TH>Specification</TH>
                <TH>Result</TH>
                <TH>Outcome</TH>
                <TH>By</TH>
              </TR>
            </THead>
            <TBody>
              {br.checks.map((c) => (
                <TR key={c.id}>
                  <TD className="font-medium text-gray-900">{c.name}</TD>
                  <TD className="text-gray-500">{c.specification ?? "—"}</TD>
                  <TD>{c.result ?? "—"}</TD>
                  <TD>
                    <StatusBadge status={c.outcome} />
                  </TD>
                  <TD className="text-gray-500">{c.performedBy ?? "—"}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>

        <Card>
          <CardHeader title="Disposition" />
          <CardBody className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Current</span>
              <StatusBadge status={br.disposition} />
            </div>
            <Row label="Reviewed by" value={br.reviewedBy ?? "—"} />
            <Row label="Approved by" value={br.approvedBy ?? "—"} />
            <Row label="Reviewed at" value={formatDate(br.reviewedAt)} />
            {br.lot ? (
              <Row
                label="Lot"
                value={
                  <Link
                    href={`/inventory/${br.lot.item.id}`}
                    className="font-mono text-xs text-brand-600 hover:underline"
                  >
                    {br.lot.lotNumber}
                  </Link>
                }
              />
            ) : null}

            {anyPending ? (
              <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-700">
                Pending QC tests must be completed before release.
              </p>
            ) : null}

            <div className="flex flex-col gap-2 pt-2">
              <DispositionButton
                id={br.id}
                disposition="RELEASED"
                label="Release lot"
                className="bg-green-600 hover:bg-green-700"
                disabled={!allPassed}
              />
              <DispositionButton
                id={br.id}
                disposition="ON_HOLD"
                label="Place on hold"
                className="bg-amber-500 hover:bg-amber-600"
              />
              <DispositionButton
                id={br.id}
                disposition="REJECTED"
                label="Reject lot"
                className="bg-red-600 hover:bg-red-700"
              />
            </div>
            {!allPassed ? (
              <p className="text-xs text-gray-400">
                Release enabled once all QC tests pass.
              </p>
            ) : null}
          </CardBody>
        </Card>
      </div>

      {br.workOrder ? (
        <Card className="mt-6">
          <CardHeader
            title="Lot Genealogy"
            subtitle={`Components consumed by ${br.workOrder.number}`}
          />
          <Table>
            <THead>
              <TR>
                <TH>Component</TH>
                <TH>Lot #</TH>
                <TH>Status</TH>
              </TR>
            </THead>
            <TBody>
              {br.workOrder.consumptions.map((c) => (
                <TR key={c.id}>
                  <TD>{c.lot.item.name}</TD>
                  <TD className="font-mono text-xs">{c.lot.lotNumber}</TD>
                  <TD>
                    <StatusBadge status={c.lot.status} />
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
      ) : null}
    </div>
  );
}

function DispositionButton({
  id,
  disposition,
  label,
  className,
  disabled,
}: {
  id: string;
  disposition: string;
  label: string;
  className: string;
  disabled?: boolean;
}) {
  return (
    <form action={setDisposition}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="disposition" value={disposition} />
      <button
        type="submit"
        disabled={disabled}
        className={`w-full rounded-md px-3 py-1.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      >
        {label}
      </button>
    </form>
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
