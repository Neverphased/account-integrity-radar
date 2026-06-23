import type { EscalationStep } from "@/lib/phase3/phase3Types";

export function EscalationWorkflow({ steps, slaStatus }: { steps: EscalationStep[]; slaStatus: string }) {
  return (
    <section className="panel p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-white">Human-in-the-Loop Escalation Workflow</h2>
        <span className="chip border-amber/40 text-amber">SLA {slaStatus.replaceAll("_", " ")}</span>
      </div>
      <div className="mt-4 space-y-3">
        {steps.map((step, index) => (
          <div key={`${step.status}-${index}`} className={`rounded-md border p-3 ${step.state === "current" ? "border-cyan/50 bg-cyan/10" : "border-line bg-panel2/60"}`}>
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-white">{step.status}</div>
                <div className="mt-1 text-xs text-slate-400">{step.current_owner} - {step.escalation_partner}</div>
              </div>
              <span className="chip border-line text-slate-300">{step.state}</span>
            </div>
            <div className="mt-3 grid gap-2 text-xs md:grid-cols-3">
              <div><span className="text-slate-500">SLA</span><div className="text-slate-200">{step.sla_clock}</div></div>
              <div><span className="text-slate-500">Next action</span><div className="text-slate-200">{step.next_required_action}</div></div>
              <div><span className="text-slate-500">Handoff</span><div className="text-slate-200">{step.handoff_notes}</div></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
