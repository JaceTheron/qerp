"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Boxes,
  Layers,
  Factory,
  ShieldCheck,
  ShoppingCart,
  Receipt,
  History,
  FlaskConical,
} from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inventory", label: "Inventory & Lots", icon: Boxes },
  { href: "/assemblies", label: "Assemblies & BOM", icon: Layers },
  { href: "/work-orders", label: "Work Orders", icon: Factory },
  { href: "/quality", label: "Quality & Batch Records", icon: ShieldCheck },
  { href: "/procurement", label: "Procurement", icon: ShoppingCart },
  { href: "/sales", label: "Sales", icon: Receipt },
  { href: "/audit", label: "Audit Trail", icon: History },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white">
      <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
          <FlaskConical size={20} />
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">QERP</p>
          <p className="text-[11px] text-gray-500">Single-Use Mfg ERP</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {nav.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
              )}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-gray-100 p-4 text-[11px] leading-relaxed text-gray-400">
        <p className="font-medium text-gray-500">GMP / 21 CFR Part 11</p>
        <p>Full lot genealogy & audit trail</p>
      </div>
    </aside>
  );
}
