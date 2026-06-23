import { AppShell } from "@/components/layout/AppShell";
import { SectionCard } from "@/components/cards/SectionCard";
import { HighRiskSummaryTable } from "@/components/tables/CaseTables";
import { getDashboardData } from "@/lib/data/selectors";

export default function WeeklyReport() {
  const d = getDashboardData();
  const latest = d.latest;
  return (
    <AppShell title="Weekly Report" subtitle="Generated briefing for account and platform integrity review.">
      <div className="grid gap-3 xl:grid-cols-3">
        <SectionCard title="Executive Summary"><p className="text-sm leading-6 text-slate-300">This week, {latest.accounts_reviewed.toLocaleString()} accounts and {latest.organizations_reviewed.toLocaleString()} organizations were reviewed. API abuse was the biggest WoW mover, while high-risk organization volume increased due to new-company, ownership-confidence, and access-anomaly signals.</p></SectionCard>
        <SectionCard title="Key Metrics"><Metric a="High-risk organizations" b={latest.high_risk_organizations.toLocaleString()} /><Metric a="Escalated cases" b={latest.escalated_cases.toLocaleString()} /><Metric a="Restricted / suspended" b={latest.restricted_or_suspended.toLocaleString()} /></SectionCard>
        <SectionCard title="Biggest WoW Movers"><Metric a="API abuse risk" b="+30.2%" /><Metric a="High-risk organizations" b="+19.6%" /><Metric a="Billing failures" b="+10.8%" /></SectionCard>
      </div>
      <div className="mt-3"><SectionCard title="Highest-Risk Cases"><HighRiskSummaryTable cases={d.highRiskCases} compact /></SectionCard></div>
      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <ReportBlock title="Decision Quality Summary" text="Reviewer agreement was 87.4%, QA pass rate was 93.6%, and decision overturn rate decreased to 6.8% in the mock calibration sample." />
        <ReportBlock title="Escalation Outcomes" text="Compliance upheld most escalations, while Security escalations were concentrated in API token sharing and credential-compromise playbooks." />
        <ReportBlock title="Audit Trail Coverage" text="100% of high-risk mock cases now include reason codes, evidence references, decision rationale, and appeal-ready audit events." />
        <ReportBlock title="SLA Performance" text="Most reviews remained on track; at-risk cases were driven by missing ownership evidence and compliance handoff latency." />
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <ReportBlock title="Account Legitimacy Risk" text="Newly incorporated companies, admin-domain mismatches, incomplete ownership evidence, and possible impersonation remain the most common legitimacy drivers." />
        <ReportBlock title="API Abuse Risk" text="Token sharing, rapid key creation, and elevated endpoint usage increased in high-risk cohorts after onboarding." />
        <ReportBlock title="Verification Risk" text="Cases with weak ownership clarity should remain restricted until documents and registry enrichment are reviewed." />
        <ReportBlock title="Recommended Actions" text="Prioritize step-up verification, token rotation, compliance escalation for possible matches, and monitoring for linked clusters." />
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <ReportBlock title="Top Reason Codes" text="API_SPIKE_POST_ONBOARDING, DOM_EMAIL_MISMATCH, LINKED_CLUSTER, and REG_RECENT_INC were the most common review drivers." />
        <ReportBlock title="Playbook Recommendations" text="API Token Sharing, Company Legitimacy Review, Linked-Account Cluster, and Possible Sanctions Match were most frequently recommended." />
        <ReportBlock title="Controls Proposed" text="Require step-up verification for API limit increases and manual review for recently incorporated companies requesting high API limits." />
        <ReportBlock title="Appeals and Overturns" text="Overturned decisions were mostly linked to newly submitted beneficial ownership evidence and updated customer verification material." />
      </div>
      <div className="mt-3"><SectionCard title="Limitations and Next Steps"><p className="text-sm leading-6 text-slate-300">This report uses fictional mock data. The next phase should wire configured public adapters, preserve the current normalized schema, add audit logging, and tune thresholds against reviewed outcomes.</p></SectionCard></div>
    </AppShell>
  );
}

function Metric({ a, b }: { a: string; b: string }) {
  return <div className="mb-3 flex items-center justify-between border-b border-line pb-2 text-sm"><span>{a}</span><span className="font-semibold text-white">{b}</span></div>;
}

function ReportBlock({ title, text }: { title: string; text: string }) {
  return <SectionCard title={title}><p className="text-sm leading-6 text-slate-300">{text}</p></SectionCard>;
}
