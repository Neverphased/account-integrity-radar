"use client";

import { useState } from "react";
import { controlSimulationResults } from "@/lib/phase3/phase3MockData";

export function ControlImpactSimulator() {
  const [selected, setSelected] = useState(controlSimulationResults[0]);
  return (
    <section className="panel p-4">
      <h2 className="text-sm font-semibold text-white">Controls Impact Simulator</h2>
      <p className="mt-1 text-xs text-slate-400">Modelled demo estimates based on mock data, not production forecasts.</p>
      <div className="mt-4 grid gap-3 lg:grid-cols-[340px_1fr]">
        <div className="space-y-2">
          {controlSimulationResults.map((item) => (
            <button key={item.control} onClick={() => setSelected(item)} className={`w-full rounded-md border p-3 text-left text-sm ${selected.control === item.control ? "border-cyan/50 bg-cyan/10 text-cyan" : "border-line bg-panel2/60 text-slate-300"}`}>
              {item.control}
            </button>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <Metric label="High-risk approvals reduced" value={`${selected.high_risk_approvals_reduced}%`} />
          <Metric label="Manual review volume added" value={`+${selected.manual_review_volume_added}`} />
          <Metric label="Customer friction" value={selected.estimated_customer_friction} />
          <Metric label="Expected abuse reduction" value={`${selected.expected_abuse_reduction}%`} />
          <Metric label="SLA impact" value={selected.estimated_sla_impact} />
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-md border border-line bg-panel2/60 p-3"><div className="text-xs text-slate-500">{label}</div><div className="mt-2 text-xl font-bold text-white">{value}</div></div>;
}
