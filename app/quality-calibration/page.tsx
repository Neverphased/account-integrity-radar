import { BarChart3, CheckCircle2, Clock, RotateCcw, Scale, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { KpiCard } from "@/components/cards/KpiCard";
import { SectionCard } from "@/components/cards/SectionCard";
import { DonutChart, TrendChart } from "@/components/charts/Charts";
import { calibrationRecords } from "@/lib/phase3/phase3MockData";

const trend = [
  { week: "Apr 27", Low: 92, Medium: 86, High: 78, Critical: 74 },
  { week: "May 4", Low: 93, Medium: 88, High: 81, Critical: 76 },
  { week: "May 11", Low: 94, Medium: 87, High: 83, Critical: 79 },
  { week: "May 18", Low: 95, Medium: 90, High: 84, Critical: 82 }
];

export default function QualityCalibration() {
  return (
    <AppShell title="Quality Calibration" subtitle="Decision quality, escalation outcomes, appeal reversals, and calibration insights.">
      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard icon={ShieldCheck} label="Reviewer Agreement" value="87.4%" delta="+ 3.1%" />
        <KpiCard icon={Scale} label="Escalation Agreement" value="91.2%" delta="+ 2.4%" />
        <KpiCard icon={RotateCcw} label="Decision Overturn Rate" value="6.8%" delta="- 1.3%" tone="teal" />
        <KpiCard icon={Clock} label="Avg Time to Decision" value="2h 18m" delta="- 14m" tone="teal" />
        <KpiCard icon={CheckCircle2} label="QA Pass Rate" value="93.6%" delta="+ 1.8%" />
        <KpiCard icon={BarChart3} label="Calibration Sample" value="184" delta="+ 24 cases" tone="amber" />
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-3">
        <SectionCard title="Decision Outcomes Over Time"><TrendChart data={trend} /></SectionCard>
        <SectionCard title="Overturn Reasons"><DonutChart centerLabel="6.8%" data={[{ name: "Ownership evidence", value: 42 }, { name: "Customer appeal", value: 24 }, { name: "Signal ambiguity", value: 19 }, { name: "Policy update", value: 15 }]} /></SectionCard>
        <SectionCard title="Top Reason Codes">{["DOM_EMAIL_MISMATCH", "API_SPIKE_POST_ONBOARDING", "LINKED_CLUSTER", "REG_RECENT_INC", "COMPLIANCE_REVIEW_REQUIRED"].map((code, i) => <div key={code} className="mb-3 flex items-center justify-between text-sm"><span>{code}</span><span className="text-flame">{28 - i * 4} reversals</span></div>)}</SectionCard>
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <SectionCard title="Calibration Insight"><p className="text-sm leading-6 text-slate-300">Most overturned decisions this week were driven by insufficient weighting of newly submitted ownership evidence. Recommendation: update review guidance for beneficial ownership documents and add a re-review prompt when ownership confidence improves.</p></SectionCard>
        <SectionCard title="Escalation Outcomes"><div className="grid gap-3 md:grid-cols-3"><Metric a="Compliance upheld" b="82%" /><Metric a="Security escalated" b="14%" /><Metric a="Sales aligned" b="96%" /></div></SectionCard>
      </div>
      <div className="mt-3">
        <SectionCard title="Calibration Review Sample">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="text-xs uppercase text-slate-500"><tr><th className="py-2">Case ID</th><th>Original Decision</th><th>QA Decision</th><th>Agreement</th><th>Reason for Difference</th><th>Reviewer</th><th>Queue</th><th>Lesson Learned</th></tr></thead>
              <tbody className="divide-y divide-line">
                {calibrationRecords.map((record) => <tr key={record.case_id} className="text-slate-200"><td className="py-3 font-mono text-cyan">{record.case_id}</td><td>{record.original_decision}</td><td>{record.QA_decision}</td><td>{record.agreement.replaceAll("_", " ")}</td><td>{record.reason_for_difference}</td><td>{record.reviewer}</td><td>{record.queue}</td><td>{record.lesson_learned}</td></tr>)}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </AppShell>
  );
}

function Metric({ a, b }: { a: string; b: string }) {
  return <div className="rounded-md border border-line bg-panel2/60 p-3"><div className="text-xs text-slate-500">{a}</div><div className="mt-1 text-2xl font-bold text-white">{b}</div></div>;
}
