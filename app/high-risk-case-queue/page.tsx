import { AlertTriangle, Eye, FolderOpen, Lock, Search, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { KpiCard } from "@/components/cards/KpiCard";
import { SectionCard } from "@/components/cards/SectionCard";
import { TrendChart } from "@/components/charts/Charts";
import { QueueTable } from "@/components/tables/CaseTables";
import { getDashboardData } from "@/lib/data/selectors";

export default function HighRiskCaseQueue() {
  const d = getDashboardData();
  const trend = d.weeklySummaries.slice(-4).map((w) => ({ week: new Date(w.week_start).toLocaleDateString("en", { month: "short", day: "numeric" }), Low: w.low_risk / 1000, Medium: w.medium_risk / 1000, High: w.high_risk / 1000, Critical: w.critical_risk / 1000 }));
  return (
    <AppShell title="High-Risk Case Queue" subtitle="Review, prioritize, and assign cases involving legitimacy, abuse, impersonation, sanctions, and platform-access risk.">
      <div className="grid gap-3 md:grid-cols-5"><KpiCard icon={AlertTriangle} label="Critical Cases" value="412" delta="+ 18.6%" tone="red" /><KpiCard icon={FolderOpen} label="In Review" value="276" delta="+ 12.4%" tone="amber" /><KpiCard icon={Lock} label="Escalated" value="236" delta="+ 15.3%" tone="amber" /><KpiCard icon={Eye} label="Monitoring" value="186" delta="- 6.2%" tone="teal" /><KpiCard icon={FolderOpen} label="Total Open Cases" value="1,247" delta="+ 10.8%" /></div>
      <div className="mt-3 grid gap-3 xl:grid-cols-[1fr_300px]">
        <SectionCard title="Case Queue" action={<div className="flex gap-2"><button className="panel flex items-center gap-2 px-3 py-2 text-xs"><Search className="h-4 w-4" /> Search cases</button><button className="panel flex items-center gap-2 px-3 py-2 text-xs"><SlidersHorizontal className="h-4 w-4" /> Filters</button></div>}>
          <div className="mb-3 flex flex-wrap gap-2">{["All Cases", "Critical", "Escalated", "Compliance Review", "Security Review", "Monitoring", "Unassigned"].map((x, i) => <span key={x} className={`chip ${i === 0 ? "border-cyan/40 text-cyan" : "border-line text-slate-300"}`}>{x}</span>)}</div>
          <QueueTable cases={d.cases} />
          <div className="mt-4 flex items-center justify-between text-sm muted"><span>Showing 1 to 12 of 1,247 results</span><span>Rows per page: 10 - 1 2 3 4 5 ... 125</span></div>
        </SectionCard>
        <aside className="space-y-3">
          <SectionCard title="Analyst Actions This Week">{["Cases Reviewed 184", "Access Restricted 67", "Tokens Revoked 42", "Accounts Escalated 31", "Cases Closed 96", "Avg. Time to Action 2h 14m"].map((x) => <div key={x} className="mb-3 flex justify-between text-sm"><span>{x.replace(/\s\d.*/, "")}</span><span className="text-white">{x.match(/\d.*$/)?.[0]}</span></div>)}</SectionCard>
          <SectionCard title="Risk Score Trend"><TrendChart data={trend} /></SectionCard>
          <SectionCard title="Top Risk Drivers">{d.topDrivers.slice(0, 5).map((x) => <div key={x.label} className="mb-3 flex justify-between text-sm"><span>{x.label}</span><span className="text-flame">{x.count}</span></div>)}</SectionCard>
        </aside>
      </div>
    </AppShell>
  );
}
