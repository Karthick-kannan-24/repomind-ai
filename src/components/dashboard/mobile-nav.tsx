
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GitBranch,
  Layers,
  ShieldCheck,
  Settings,
} from "lucide-react";

const items = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Analyze", href: "/dashboard/repositories", icon: GitBranch },
  { label: "Analyses", href: "/dashboard/analyses", icon: Layers },
  { label: "Security", href: "/dashboard/security", icon: ShieldCheck },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.07] bg-[#0D0A12]/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-md items-center justify-around py-2">
        {items.map((item) => {
          const Icon = item.icon;

          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`rm-interactive rm-focus-ring flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 transition ${
                active
                  ? "text-[#B9A2FF]"
                  : "text-[#91899F] hover:text-[#B9A2FF]"
              }`}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span className="text-[9px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
