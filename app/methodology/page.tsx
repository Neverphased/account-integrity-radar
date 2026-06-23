import { AppShell } from "@/components/layout/AppShell";
import { SectionCard } from "@/components/cards/SectionCard";

const blocks = [
  ["Purpose", "Account Integrity Radar is a defensive workbench for reviewing organization legitimacy, account access risk, API abuse, billing abuse, impersonation indicators, and compliance escalation needs."],
  ["Data model", "The normalized IntegrityCase model joins organization, account, evidence, ownership, verification document, signal, enrichment, score, and recommended action fields."],
  ["Mock internal data", "Version 1 runs entirely from deterministic fictional mock data. No real personal data, suspicious links, database, API keys, or external services are required."],
  ["Future public enrichment sources", "Adapter stubs are ready for Companies House, OpenCorporates, GLEIF LEI, OpenSanctions, urlscan.io, URLhaus, and WHOIS domain intelligence."],
  ["Risk scoring model", "Transparent scoring adds points for newly incorporated companies, inactive or unverified status, domain mismatch, new domains, watchlist review, low ownership confidence, suspicious geography, API spikes, billing risk, impersonation, and linked-account clusters. Scores are capped at 100."],
  ["Reason-code scoring", "Phase 3 breaks scores into reason codes with score impact, evidence source, confidence, mock/demo labels, and mitigations that would reduce risk."],
  ["Public vs mock evidence separation", "Live public registry evidence is neutral verification input. Mock internal telemetry is clearly labelled and is not attached to real companies as abuse evidence."],
  ["Linked-entity analysis", "The investigation workspace maps mock relationships between organization, account, domains, token, payment instrument, IP range, device, support ticket, owner, and related cases."],
  ["Human-in-the-loop decisioning", "The decision matrix produces analyst-ready recommendations and alternative actions, but every durable enforcement outcome requires human review."],
  ["Auditability and appeals", "Audit events record evidence, reason codes, status changes, escalation paths, customer impact, and appeal outcomes for QA and re-review."],
  ["Quality calibration", "The quality dashboard tracks agreement rates, overturns, SLA performance, top reversal reason codes, and calibration lessons to improve guidance over time."],
  ["Limitations", "Mock signals demonstrate workflow design; they are not fraud determinations. Public enrichment will require source-specific matching, false-positive handling, rate limits, and audit logging."],
  ["Human review requirement", "The system recommends actions but does not make irreversible enforcement decisions without an analyst review path."],
  ["Defensive-only use", "The application supports risk triage, compliance escalation, customer verification, and abuse prevention. It does not provide offensive techniques or live suspicious links."],
  ["Account & Platform Integrity mapping", "The workflow maps raw account and organization signals into investigation context, transparent scoring, case queues, controls, and weekly executive reporting."]
];

export default function Methodology() {
  return (
    <AppShell title="Methodology" subtitle="How the integrity workflow models, scores, and operationalizes risk.">
      <div className="mb-3 rounded-lg border border-amber/40 bg-amber/10 p-4 text-sm text-amber">
        This demo does not make automated enforcement decisions. It creates analyst-ready recommendations and auditable decision support.
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {blocks.map(([title, body]) => <SectionCard key={title} title={title}><p className="text-sm leading-6 text-slate-300">{body}</p></SectionCard>)}
      </div>
    </AppShell>
  );
}
