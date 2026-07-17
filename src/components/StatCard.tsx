import Link from "next/link";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  sublabel,
  href,
  accent = "brand",
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  href?: string;
  accent?: "brand" | "green" | "amber" | "red";
}) {
  const accents: Record<string, string> = {
    brand: "text-brand-600",
    green: "text-green-600",
    amber: "text-amber-600",
    red: "text-red-600",
  };

  const inner = (
    <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className={cn("mt-2 text-3xl font-semibold", accents[accent])}>
        {value}
      </p>
      {sublabel ? (
        <p className="mt-1 text-xs text-gray-400">{sublabel}</p>
      ) : null}
    </div>
  );

  return href ? <Link href={href}>{inner}</Link> : inner;
}
