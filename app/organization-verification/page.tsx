import { Building2, FileText, Globe2, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SectionCard } from "@/components/cards/SectionCard";
import { Gauge } from "@/components/charts/Charts";
import { actionLabel } from "@/components/tables/CaseTables";
import { getCaseByOrganization } from "@/lib/data/selectors";
import { PublicRegistryLookup } from "@/components/case/PublicRegistryLookup";

export default function OrganizationVerification() {
  const c = getCaseByOrganization();
  return (
    <AppShell title="Organization Verification" subtitle="Investigate legitimacy, ownership, and verification evidence for customer organizations.">
      <div className="mb-3 flex flex-wrap gap-2">
        <span className="chip border-cyan/40 bg-cyan/10 text-cyan">Demo Case View</span>
        <span className="chip border-slate-600 bg-slate-800/60 text-slate-300">Public Registry Lookup below</span>
        <span className="chip border-amber/40 bg-amber/10 text-amber">Mock internal telemetry is clearly separate from public registry evidence</span>
      </div>
      <div className="grid gap-3 xl:grid-cols-12">
        <section className="panel p-5 xl:col-span-7">
          <div className="flex items-start gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-lg bg-cyan/10"><Building2 className="h-8 w-8 text-cyan" /></div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3"><h2 className="text-2xl font-bold text-white">{c.organization_name}</h2><span className="chip border-flame/40 bg-flame/10 text-flame">High Risk</span></div>
              <p className="mt-1 text-sm muted">Enterprise SaaS - AI/ML Platform - Customer since Feb 14, 2025</p>
              <div className="mt-5 grid gap-4 text-sm md:grid-cols-3">
                <Info label="Requested Access Type" value={c.requested_access_type} />
                <Info label="Website Domain" value={c.website_domain} />
                <Info label="Login Geography Count" value={`${c.login_geography_count} countries`} />
                <Info label="Company Status" value={c.company_status} />
                <Info label="Admin Email Domain" value={c.admin_email_domain} />
                <Info label="API Usage Change" value={`+${c.api_usage_change_pct}%`} danger />
                <Info label="Jurisdiction" value={c.jurisdiction} />
                <Info label="Ownership Confidence" value={`Medium (${c.ownership_confidence}%)`} />
                <Info label="Linked Accounts" value={`${c.linked_account_cluster_size}`} />
              </div>
            </div>
          </div>
        </section>
        <section className="panel p-5 xl:col-span-2"><div className="text-center text-sm muted">Overall Risk Score</div><Gauge score={c.risk_score} /><div className="mt-3 text-center"><span className="chip border-danger/40 bg-danger/10 text-danger">{actionLabel(c.recommended_action)}</span></div></section>
        <SectionCard title="Confidence & Risk Summary" className="xl:col-span-3">
          {["Entity Legitimacy 58%", "Ownership Clarity 42%", "Data Consistency 61%", "Behavior Risk 85%", "Verification Strength 55%"].map((x, i) => <div key={x} className="mb-4"><div className="mb-1 flex justify-between text-sm"><span>{x}</span><span className={i === 3 ? "text-danger" : "text-amber"}>{i === 3 ? "High" : "Medium"}</span></div><div className="h-2 rounded bg-slate-800"><div className={`h-2 rounded ${i === 3 ? "bg-danger" : "bg-cyan"}`} style={{ width: x.match(/\d+/)?.[0] + "%" }} /></div></div>)}
          <p className="rounded-md border border-danger/40 bg-danger/10 p-3 text-sm text-slate-200">Multiple high-risk signals detected including rapid API usage increase, geographic dispersion, and incomplete ownership clarity.</p>
        </SectionCard>
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-4">
        <SectionCard title="Evidence Timeline">{c.evidence_events.map((e) => <div key={e.id} className="mb-4 border-l-2 border-cyan pl-3 text-sm"><div className="text-white">{e.title}</div><div className="muted">{e.detail}</div></div>)}</SectionCard>
        <SectionCard title="Ownership & Entity Structure">{c.ownership_structure.map((o) => <div key={o.id} className="mb-3 rounded-md border border-line bg-panel2 p-3 text-sm"><div className="font-semibold text-white">{o.name}</div><div className="muted">{o.jurisdiction} - {o.ownership_pct}% - confidence {o.confidence}%</div></div>)}</SectionCard>
        <SectionCard title="Domain & Email Consistency"><Info label="Domain Age" value="1.1 years" /><Info label="WHOIS Privacy" value="Protected" danger /><Info label="Admin Email Domain" value={c.admin_email_domain} /><Info label="SPF / DKIM / DMARC" value="Pass / Pass / Pass" /></SectionCard>
        <SectionCard title="Verification Documents & Status">{c.verification_documents.map((d) => <div key={d.id} className="mb-3 flex items-center justify-between text-sm"><span className="flex items-center gap-2"><FileText className="h-4 w-4 text-slate-400" />{d.type}</span><span className={d.status === "uploaded" ? "text-teal" : "text-amber"}>{d.status}</span></div>)}</SectionCard>
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <SectionCard title="Analyst Rationale"><p className="text-sm leading-6 text-slate-300">{c.analyst_rationale}</p></SectionCard>
        <SectionCard title="Recommended Decision"><div className="grid gap-3 md:grid-cols-4">{["Request More Verification", "Restrict Access", "Escalate to Compliance", "Approve with Monitoring"].map((x, i) => <div key={x} className={`rounded-lg border p-4 ${i === 2 ? "border-danger bg-danger/10" : "border-line bg-panel2/70"}`}><ShieldAlert className="mb-3 h-5 w-5 text-cyan" /><div className="text-sm font-semibold text-white">{x}</div><button className="mt-4 w-full rounded-md border border-cyan/30 py-2 text-xs text-cyan">{i === 2 ? "Recommended" : "Select"}</button></div>)}</div></SectionCard>
      </div>
      <div className="mt-5">
        <div className="mb-3">
          <h2 className="text-xl font-bold text-white">Public Registry Lookup</h2>
          <p className="mt-1 text-sm text-slate-400">Neutral live lookup for real UK public company registry records. No mock risk labels are attached to real companies.</p>
        </div>
        <PublicRegistryLookup />
      </div>
    </AppShell>
  );
}

function Info({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return <div className="mb-3 flex items-center justify-between gap-3 text-sm"><span className="flex items-center gap-2 text-slate-400"><Globe2 className="h-3 w-3" />{label}</span><span className={danger ? "text-flame" : "text-slate-100"}>{value}</span></div>;
}
