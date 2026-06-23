import type { LucideIcon } from "lucide-react";

export function KpiCard({ label, value, delta, icon: Icon, tone = "cyan" }: { label: string; value: string; delta: string; icon: LucideIcon; tone?: "cyan" | "amber" | "red" | "teal" }) {
  const toneClass = {
    cyan: "text-cyan bg-cyan/10",
    amber: "text-amber bg-amber/10",
    red: "text-danger bg-danger/10",
    teal: "text-teal bg-teal/10"
  }[tone];
  return (
    <div className="panel p-4">
      <div className="flex items-center gap-3">
        <div className={`grid h-10 w-10 place-items-center rounded-lg ${toneClass}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-xs text-slate-400">{label}</div>
          <div className="mt-1 text-2xl font-bold text-white">{value}</div>
          <div className={`mt-1 text-xs ${delta.startsWith("-") ? "text-teal" : "text-flame"}`}>{delta}</div>
        </div>
      </div>
    </div>
  );
}
