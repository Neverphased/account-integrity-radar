import type { Playbook } from "@/lib/phase3/phase3Types";

export function RecommendedPlaybook({ playbooks }: { playbooks: Playbook[] }) {
  const primary = playbooks[0];
  if (!primary) return null;
  return (
    <section className="panel p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Recommended Playbook</h2>
          <p className="mt-1 text-xs text-slate-400">{primary.owning_team} owns this workflow.</p>
        </div>
        <span className="chip border-cyan/40 text-cyan">{primary.severity}</span>
      </div>
      <div className="mt-3 text-lg font-bold text-white">{primary.name}</div>
      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        <List title="Trigger conditions" items={primary.trigger_conditions} />
        <List title="Evidence required" items={primary.evidence_required} />
        <List title="Exit criteria" items={primary.exit_criteria} />
      </div>
      <div className="mt-4 rounded-md border border-line bg-panel2/60 p-3">
        <div className="mb-2 text-sm font-semibold text-white">Steps</div>
        <ol className="space-y-2 text-sm text-slate-300">
          {primary.steps.map((step, index) => <li key={step}>{index + 1}. {step}</li>)}
        </ol>
      </div>
      <div className="mt-3 text-sm text-teal">Customer comms: {primary.customer_comms_guidance}</div>
    </section>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return <div><div className="mb-2 text-sm font-semibold text-white">{title}</div>{items.map((item) => <div key={item} className="mb-2 text-sm text-slate-300">{item}</div>)}</div>;
}
