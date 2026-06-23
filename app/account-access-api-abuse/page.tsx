import { AlertOctagon, Building2, CreditCard, KeyRound, Network, UserRoundX } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { KpiCard } from "@/components/cards/KpiCard";
import { SectionCard } from "@/components/cards/SectionCard";
import { ApiAreaChart, DonutChart } from "@/components/charts/Charts";
import { getDashboardData } from "@/lib/data/selectors";

export default function AccountAccessApiAbuse() {
  const d = getDashboardData();
  const area = d.weeklySummaries.slice(-6).map((w) => ({ week: new Date(w.week_start).toLocaleDateString("en", { month: "short", day: "numeric" }), total: w.api_abuse, anomalous: Math.round(w.api_abuse * 0.16) }));
  return (
    <AppShell title="Account Access & API Abuse" subtitle="Monitor suspicious sign-ins, token misuse, access anomalies, and API abuse patterns.">
      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard icon={UserRoundX} label="Suspicious Sign-Ins" value="3,842" delta="+ 18.7%" />
        <KpiCard icon={Building2} label="Affected Organizations" value="1,248" delta="+ 14.2%" />
        <KpiCard icon={KeyRound} label="High-Risk API Tokens" value="6,731" delta="+ 22.9%" tone="amber" />
        <KpiCard icon={Network} label="Usage Anomalies" value="12,367" delta="+ 24.3%" />
        <KpiCard icon={CreditCard} label="Billing Failures" value="876" delta="+ 19.6%" tone="red" />
        <KpiCard icon={AlertOctagon} label="Linked-Account Clusters" value="432" delta="+ 11.4%" tone="teal" />
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-4">
        <SectionCard title="Login Geography Anomalies"><div className="relative h-52 rounded-md bg-[radial-gradient(circle_at_25%_45%,#f97316_0_4%,transparent_5%),radial-gradient(circle_at_52%_35%,#ef4444_0_3%,transparent_4%),radial-gradient(circle_at_72%_52%,#f97316_0_3%,transparent_4%),linear-gradient(135deg,#0f2740,#081629)]"><div className="absolute bottom-4 left-4 right-4 h-2 rounded bg-gradient-to-r from-cyan via-amber to-danger" /></div></SectionCard>
        <SectionCard title="API Usage Trend"><ApiAreaChart data={area} /></SectionCard>
        <SectionCard title="Risk by Abuse Category"><DonutChart centerLabel="3,842" data={[{ name: "Token Sharing", value: 1210 }, { name: "Impossible Travel", value: 929 }, { name: "Disposable Admin Emails", value: 685 }, { name: "Rapid Key Creation", value: 523 }]} /></SectionCard>
        <SectionCard title="Token Permission Exposure"><DonutChart centerLabel="6,731" data={[{ name: "All / Full Access", value: 2294 }, { name: "Write / Modify", value: 1837 }, { name: "Read / List", value: 1455 }, { name: "Billing / Usage", value: 639 }]} /></SectionCard>
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-3">
        <SectionCard title="Top Detection Signals">{["Token Sharing", "Impossible Travel", "Disposable Admin Emails", "Rapid Key Creation", "Elevated Endpoint Usage", "Unusual Billing Patterns"].map((x, i) => <Row key={x} a={x} b={`${1210 - i * 181}`} c={i < 3 ? "High" : "Medium"} />)}</SectionCard>
        <SectionCard title="Recent Suspicious Indicators">{["site-login-secure[.]com", "openai-auth-support[.]net", "api-openai-verify[.]org", "chatgpt-token-update[.]io", "gpt-verify-account[.]co"].map((x, i) => <Row key={x} a={x} b={`${342 - i * 41} observations`} c={i < 4 ? "High" : "Medium"} />)}</SectionCard>
        <SectionCard title="Top Recommended Controls">{["Enforce step-up verification for high-risk sign-ins", "Rotate exposed API tokens", "Tighten rate limits on sensitive endpoints", "Improve billing controls and alerts", "Restrict access pending review"].map((x, i) => <Row key={x} a={x} b={i < 2 ? "High" : "Medium"} c="Control" />)}</SectionCard>
      </div>
      <div className="mt-3"><SectionCard title="High-Risk Organizations & Accounts">{d.highRiskCases.slice(0, 6).map((c) => <Row key={c.case_id} a={c.organization_name} b={c.risk_drivers[0]?.label ?? "Review"} c={`${c.risk_score}`} />)}</SectionCard></div>
    </AppShell>
  );
}

function Row({ a, b, c }: { a: string; b: string; c: string }) {
  return <div className="mb-2 grid grid-cols-[1fr_auto_auto] gap-3 border-b border-line pb-2 text-sm"><span className="text-slate-200">{a}</span><span className="muted">{b}</span><span className="chip border-flame/40 text-flame">{c}</span></div>;
}
