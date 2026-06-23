import Link from "next/link";
import type { IntegrityCase } from "@/lib/schema/types";

const bucketClass = {
  Low: "border-cyan/30 bg-cyan/10 text-cyan",
  Medium: "border-amber/40 bg-amber/10 text-amber",
  High: "border-flame/40 bg-flame/10 text-flame",
  Critical: "border-danger/40 bg-danger/10 text-danger"
};

export function RiskPill({ label }: { label: keyof typeof bucketClass }) {
  return <span className={`chip ${bucketClass[label]}`}>{label}</span>;
}

export function actionLabel(action: string) {
  return action.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function HighRiskSummaryTable({ cases, compact = false }: { cases: IntegrityCase[]; compact?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="text-xs uppercase text-slate-500">
          <tr>
            <th className="py-2">Case ID</th>
            <th>Organization</th>
            <th>Risk</th>
            <th>Primary Driver</th>
            <th>Status</th>
            {!compact && <th>Owner</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {cases.slice(0, compact ? 5 : 10).map((item) => (
            <tr key={item.case_id} className="text-slate-200">
              <td className="py-3 font-mono text-xs text-cyan">{item.case_id}</td>
              <td>{item.organization_name}</td>
              <td><span className="rounded-full border border-danger/40 px-3 py-1 text-danger">{item.risk_score}</span></td>
              <td>{item.risk_drivers[0]?.label ?? "Manual review"}</td>
              <td><RiskPill label={item.risk_bucket} /></td>
              {!compact && <td>{item.owner}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function QueueTable({ cases }: { cases: IntegrityCase[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1100px] text-left text-sm">
        <thead className="text-xs uppercase text-slate-500">
          <tr>
            <th className="py-2">Priority</th><th>Case ID</th><th>Organization / Account</th><th>Requested Access</th><th>Risk Score</th><th>Risk Drivers</th><th>Evidence Summary</th><th>Recommended Action</th><th>Owner</th><th>Age</th><th>Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {cases.slice(0, 12).map((item, index) => (
            <tr key={item.case_id} className="align-top text-slate-200">
              <td className="py-3"><RiskPill label={item.risk_bucket} /></td>
              <td className="font-mono text-xs text-cyan"><Link href={`/case-investigation/${item.case_id}`}>{item.case_id}</Link></td>
              <td><div className="font-medium text-white">{item.organization_name}</div><div className="text-xs muted">{item.website_domain}</div></td>
              <td>{item.requested_access_type}</td>
              <td><span className="rounded-full border border-danger/40 px-3 py-1 text-danger">{item.risk_score}</span></td>
              <td>{item.risk_drivers.slice(0, 2).map((d) => d.label).join(", ")}</td>
              <td>{item.evidence_events[0]?.detail}</td>
              <td><span className="chip border-flame/40 bg-flame/10 text-flame">{actionLabel(item.recommended_action)}</span></td>
              <td>{item.owner}</td>
              <td>{index + 2}h</td>
              <td>{item.case_status.replace("_", " ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
