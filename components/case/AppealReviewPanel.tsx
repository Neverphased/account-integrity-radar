import type { AppealReview } from "@/lib/phase3/phase3Types";

export function AppealReviewPanel({ appeal }: { appeal: AppealReview }) {
  return (
    <section className="panel p-4">
      <h2 className="text-sm font-semibold text-white">Appeal / Re-review Flow</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <Field label="Original decision" value={appeal.original_decision} />
        <Field label="Appeal status" value={appeal.appeal_status.replaceAll("_", " ")} />
        <Field label="Reviewer" value={appeal.reviewer} />
        <Field label="Decision changed" value={appeal.decision_changed ? "Yes" : "No"} />
        <Field label="Final decision" value={appeal.final_decision} />
        <Field label="Appeal received" value={appeal.appeal_received_at ? new Date(appeal.appeal_received_at).toLocaleString() : "Not received"} />
      </div>
      <div className="mt-4 rounded-md border border-line bg-panel2/60 p-3">
        <div className="text-sm font-semibold text-white">New evidence submitted</div>
        <div className="mt-2 flex flex-wrap gap-2">{appeal.new_evidence_submitted.map((item) => <span key={item} className="chip border-cyan/30 text-cyan">{item}</span>)}</div>
      </div>
      <p className="mt-3 text-sm text-slate-300">{appeal.rationale}</p>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return <div className="rounded-md border border-line bg-panel2/60 p-3"><div className="text-xs text-slate-500">{label}</div><div className="mt-1 text-sm text-white">{value}</div></div>;
}
