import Link from "next/link";
import { ArrowLeft, Building2, Clock, FileText, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SectionCard } from "@/components/cards/SectionCard";
import { actionLabel, RiskPill } from "@/components/tables/CaseTables";
import { ExplainableRiskScore } from "@/components/case/ExplainableRiskScore";
import { LinkedEntityGraph } from "@/components/case/LinkedEntityGraph";
import { AuditTrail } from "@/components/case/AuditTrail";
import { EscalationWorkflow } from "@/components/case/EscalationWorkflow";
import { DecisionMatrix } from "@/components/case/DecisionMatrix";
import { RecommendedPlaybook } from "@/components/case/RecommendedPlaybook";
import { CustomerImpactPanel } from "@/components/case/CustomerImpactPanel";
import { AppealReviewPanel } from "@/components/case/AppealReviewPanel";
import { getInvestigationCase } from "@/lib/phase3/phase3MockData";

export default async function CaseInvestigationPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  const investigation = getInvestigationCase(decodeURIComponent(caseId));
  const c = investigation.base_case;
  return (
    <AppShell title="Case Investigation" subtitle="Explainable, auditable, human-reviewed access decision workspace.">
      <div className="mb-3">
        <Link href="/high-risk-case-queue" className="inline-flex items-center gap-2 text-sm text-cyan"><ArrowLeft className="h-4 w-4" /> Back to queue</Link>
      </div>
      <div className="grid gap-3 xl:grid-cols-12">
        <section className="panel p-5 xl:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-lg bg-cyan/10"><Building2 className="h-7 w-7 text-cyan" /></div>
              <div>
                <div className="font-mono text-xs text-cyan">{c.case_id}</div>
                <h2 className="mt-1 text-2xl font-bold text-white">{c.organization_name}</h2>
                <p className="mt-1 text-sm text-slate-400">{c.account_owner} - {c.requested_access_type}</p>
              </div>
            </div>
            <RiskPill label={c.risk_bucket} />
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-4">
            <Info label="Risk score" value={String(c.risk_score)} />
            <Info label="Recommended action" value={actionLabel(investigation.decision_matrix_result.primary_action)} />
            <Info label="Assigned owner" value={investigation.assigned_owner} />
            <Info label="SLA status" value={investigation.sla_status.replaceAll("_", " ")} />
            <Info label="Opened" value={new Date(investigation.opened_at).toLocaleDateString()} />
            <Info label="Age" value={investigation.age} />
            <Info label="Current queue" value={investigation.current_queue} />
            <Info label="Next action due" value={investigation.next_action_due} />
          </div>
          <div className="mt-4 rounded-md border border-amber/40 bg-amber/10 p-3 text-sm text-amber">
            Mock internal telemetry is labelled as demo data. Public registry evidence remains neutral and separate.
          </div>
        </section>
        <SectionCard title="Recommended Action" className="xl:col-span-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-8 w-8 text-flame" />
            <div>
              <div className="text-lg font-bold text-white">Restrict access + request evidence</div>
              <div className="text-sm text-slate-400">Escalate to Compliance for human review.</div>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-300">{investigation.next_required_action}</p>
        </SectionCard>
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-[1fr_380px]">
        <ExplainableRiskScore score={c.risk_score} bucket={c.risk_bucket} reasonCodes={investigation.reason_codes} />
        <SectionCard title="Public Registry Evidence">
          {c.public_enrichment.map((item) => <div key={`${item.source}-${item.checked_at}`} className="mb-3 rounded-md border border-line bg-panel2/60 p-3 text-sm"><div className="font-semibold text-white">{item.source}</div><div className="mt-1 text-slate-300">{item.summary}</div><span className="mt-2 inline-block chip border-cyan/30 text-cyan">Neutral verification evidence</span></div>)}
        </SectionCard>
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <SectionCard title="Mock Internal Telemetry">
          <Info label="API usage change" value={`+${c.api_usage_change_pct}%`} />
          <Info label="Login geography count" value={`${c.login_geography_count} countries`} />
          <Info label="Billing risk signal" value={c.billing_risk_signal ? "Present (mock)" : "Not present"} />
          <Info label="Linked account cluster" value={`${c.linked_account_cluster_size} linked accounts`} />
        </SectionCard>
        <SectionCard title="Evidence Timeline">
          {c.evidence_events.map((event) => <div key={event.id} className="mb-3 border-l-2 border-cyan pl-3 text-sm"><div className="font-semibold text-white">{event.title}</div><div className="mt-1 text-slate-400">{event.detail}</div></div>)}
        </SectionCard>
      </div>

      <div className="mt-3"><LinkedEntityGraph nodes={investigation.linked_entities} edges={investigation.linked_entity_edges} /></div>

      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <DecisionMatrix result={investigation.decision_matrix_result} />
        <EscalationWorkflow steps={investigation.escalation_workflow} slaStatus={investigation.sla_status} />
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <RecommendedPlaybook playbooks={investigation.playbook_recommendations} />
        <CustomerImpactPanel impact={investigation.customer_impact} />
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <AppealReviewPanel appeal={investigation.appeal_review} />
        <SectionCard title="Related Cases">
          {investigation.related_cases.map((caseId) => <Link key={caseId} href={`/case-investigation/${caseId}`} className="mb-2 flex items-center justify-between rounded-md border border-line bg-panel2/60 p-3 text-sm text-slate-200"><span className="font-mono text-cyan">{caseId}</span><span>Open</span></Link>)}
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-400"><Clock className="h-4 w-4" /> Related cases are mock/demo cluster evidence.</div>
        </SectionCard>
      </div>

      <div className="mt-3"><AuditTrail events={investigation.audit_events} /></div>
    </AppShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-md border border-line bg-panel2/60 p-3 text-sm"><div className="flex items-center gap-2 text-xs text-slate-500"><FileText className="h-3 w-3" />{label}</div><div className="mt-1 text-slate-100">{value}</div></div>;
}
