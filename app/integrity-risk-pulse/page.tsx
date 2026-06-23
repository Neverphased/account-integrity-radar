import { AlertTriangle, Building2, Lock, TrendingUp, UserCheck, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { KpiCard } from "@/components/cards/KpiCard";
import { SectionCard } from "@/components/cards/SectionCard";
import { DonutChart, TrendChart } from "@/components/charts/Charts";
import { HighRiskSummaryTable } from "@/components/tables/CaseTables";
import { getDashboardData } from "@/lib/data/selectors";

export default function IntegrityRiskPulse() {
  const data = getDashboardData();
  const latest = data.latest;
  const trend = data.weeklySummaries.map((w) => ({
    week: new Date(w.week_start).toLocaleDateString("en", { month: "short", day: "numeric" }),
    Low: w.low_risk,
    Medium: w.medium_risk,
    High: w.high_risk,
    Critical: w.critical_risk
  }));
  return (
    <AppShell title="Integrity Risk Pulse" subtitle="Executive overview of account legitimacy, platform-access, and abuse risk.">
      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard icon={Users} label="Accounts Reviewed" value={latest.accounts_reviewed.toLocaleString()} delta="+ 12.4% vs May 5 - May 11" />
        <KpiCard icon={Building2} label="Organizations Reviewed" value={latest.organizations_reviewed.toLocaleString()} delta="+ 8.7% vs May 5 - May 11" />
        <KpiCard icon={AlertTriangle} label="High-Risk Organizations" value={latest.high_risk_organizations.toLocaleString()} delta="+ 19.6% vs May 5 - May 11" tone="amber" />
        <KpiCard icon={UserCheck} label="Escalated Cases" value={latest.escalated_cases.toLocaleString()} delta="+ 15.3% vs May 5 - May 11" tone="amber" />
        <KpiCard icon={Lock} label="Restricted / Suspended" value={latest.restricted_or_suspended.toLocaleString()} delta="+ 10.8% vs May 5 - May 11" tone="red" />
        <KpiCard icon={TrendingUp} label="Biggest WoW Mover" value="API Abuse" delta="+ 30.2% vs May 5 - May 11" tone="teal" />
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-12">
        <SectionCard title="Risk Bucket Distribution" className="xl:col-span-3">
          <DonutChart centerLabel="1.25M" data={[{ name: "Low", value: latest.low_risk }, { name: "Medium", value: latest.medium_risk }, { name: "High", value: latest.high_risk }, { name: "Critical", value: latest.critical_risk }]} />
        </SectionCard>
        <div className="xl:col-span-5"><SectionCard title="Weekly Risk Trend (Accounts)"><TrendChart data={trend} /></SectionCard></div>
        <div className="xl:col-span-4"><SectionCard title="Top Risk Drivers">
          <div className="space-y-3">{data.topDrivers.slice(0, 7).map((d) => <div key={d.label} className="flex items-center justify-between text-sm"><span>{d.label}</span><span className="text-flame">{d.count} cases</span></div>)}</div>
        </SectionCard></div>
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-12">
        <SectionCard title="Risk Category Split (Accounts)" className="xl:col-span-3">
          <DonutChart centerLabel="1.25M" data={[{ name: "Account Legitimacy", value: latest.account_legitimacy }, { name: "Access Abuse", value: latest.access_abuse }, { name: "API Abuse", value: latest.api_abuse }]} />
        </SectionCard>
        <div className="xl:col-span-5"><SectionCard title="Headline Insights">
          <div className="space-y-4 text-sm text-slate-300">
            <p><b className="text-cyan">API abuse risk</b> increased 30.2% WoW, driven by elevated token sharing and atypical endpoint usage.</p>
            <p><b className="text-amber">High-risk organizations</b> rose 19.6%, with finance, digital goods, and ad-tech verticals most impacted.</p>
            <p><b className="text-teal">Access anomalies</b> decreased after recent MFA enforcement updates.</p>
          </div>
        </SectionCard></div>
        <div className="xl:col-span-4"><SectionCard title="Top Recommended Actions">
          {["Enforce step-up verification for high-risk sign-ins", "Revoke and rotate elevated API tokens", "Review accounts with payment instrument risk", "Investigate device / network anomalies"].map((x, i) => <div key={x} className="mb-3 flex items-center justify-between rounded-md bg-panel2/70 p-3 text-sm"><span>{x}</span><span className="chip border-flame/40 text-flame">{i < 2 ? "High" : "Medium"}</span></div>)}
        </SectionCard></div>
      </div>
      <div className="mt-3"><SectionCard title="High-Risk Cases Summary"><HighRiskSummaryTable cases={data.highRiskCases} /></SectionCard></div>
    </AppShell>
  );
}
