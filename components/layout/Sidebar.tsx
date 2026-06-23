"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BarChart3, BookOpen, FileText, ListChecks, Radar, SearchCheck, ShieldCheck, TriangleAlert } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

const nav = [
  { href: "/integrity-risk-pulse", label: "Integrity Risk Pulse", icon: Activity },
  { href: "/organization-verification", label: "Organization Verification", icon: ShieldCheck },
  { href: "/account-access-api-abuse", label: "Account Access & API Abuse", icon: Radar },
  { href: "/high-risk-case-queue", label: "High-Risk Case Queue", icon: TriangleAlert },
  { href: "/case-investigation", label: "Case Investigation", icon: SearchCheck },
  { href: "/quality-calibration", label: "Quality Calibration", icon: BarChart3 },
  { href: "/controls-playbooks", label: "Controls & Playbooks", icon: ListChecks },
  { href: "/methodology", label: "Methodology", icon: BookOpen },
  { href: "/weekly-report", label: "Weekly Report", icon: BarChart3 }
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-[#06101d] p-5 lg:block">
      <Logo />
      <nav className="mt-8 space-y-2">
        {nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-md px-3 py-3 text-sm transition ${active ? "bg-cyan/12 text-white ring-1 ring-cyan/30" : "text-slate-300 hover:bg-white/5"}`}>
              <Icon className={active ? "h-4 w-4 text-cyan" : "h-4 w-4 text-slate-400"} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="absolute bottom-5 left-5 right-5 space-y-4">
        <div className="panel p-3">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-panel2 text-sm font-semibold">AT</div>
            <div>
              <div className="text-sm font-semibold text-white">Alex Thompson</div>
              <div className="text-xs muted">Integrity Operations</div>
            </div>
          </div>
        </div>
        <Link href="/weekly-report" className="flex items-center gap-2 text-sm text-slate-400 hover:text-cyan">
          <FileText className="h-4 w-4" /> Weekly briefing ready
        </Link>
      </div>
    </aside>
  );
}
