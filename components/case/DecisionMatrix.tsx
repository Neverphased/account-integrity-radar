import type { DecisionMatrixResult } from "@/lib/phase3/phase3Types";
import { actionLabel } from "@/components/tables/CaseTables";

export function DecisionMatrix({ result }: { result: DecisionMatrixResult }) {
  return (
    <section className="panel p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Decision Matrix</h2>
          <p className="mt-1 text-xs text-slate-400">Recommendation engine for human-reviewed access decisions.</p>
        </div>
        <span className="chip border-flame/40 bg-flame/10 text-flame">{actionLabel(result.primary_action)}</span>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        <Block title="Why recommended" items={result.rationale} />
        <Block title="Alternative actions" items={result.alternative_actions.map(actionLabel)} />
        <Block title="Evidence that could change it" items={result.evidence_that_would_change_decision} />
      </div>
      <div className="mt-4 rounded-md border border-amber/40 bg-amber/10 p-3 text-sm text-amber">
        Human review required before durable enforcement. Revenue impact does not bypass safety review.
      </div>
    </section>
  );
}

function Block({ title, items }: { title: string; items: string[] }) {
  return <div className="rounded-md border border-line bg-panel2/60 p-3"><div className="mb-2 text-sm font-semibold text-white">{title}</div>{items.map((item) => <div key={item} className="mb-2 text-sm text-slate-300">{item}</div>)}</div>;
}
