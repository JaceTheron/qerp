import { cn } from "@/lib/utils";
import { statusColor } from "@/lib/constants";

export function Badge({
  children,
  className,
  status,
}: {
  children: React.ReactNode;
  className?: string;
  status?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        status ? statusColor(status) : "bg-gray-100 text-gray-700 border-gray-200",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge status={status}>{status.replace(/_/g, " ")}</Badge>;
}
