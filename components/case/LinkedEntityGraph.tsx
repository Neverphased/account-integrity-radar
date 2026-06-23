"use client";

import { useState } from "react";
import type { LinkedEntityEdge, LinkedEntityNode } from "@/lib/phase3/phase3Types";

const positions: Record<string, { x: number; y: number }> = {
  org: { x: 310, y: 160 },
  account: { x: 105, y: 80 },
  email: { x: 105, y: 230 },
  domain: { x: 305, y: 50 },
  token: { x: 520, y: 75 },
  payment: { x: 520, y: 235 },
  ip: { x: 305, y: 295 },
  device: { x: 700, y: 155 },
  owner: { x: 305, y: 420 },
  ticket: { x: 105, y: 380 },
  related: { x: 700, y: 330 }
};

const color = { Low: "#20d3dc", Medium: "#facc15", High: "#f97316", Critical: "#ef4444" };

export function LinkedEntityGraph({ nodes, edges }: { nodes: LinkedEntityNode[]; edges: LinkedEntityEdge[] }) {
  const [selected, setSelected] = useState<LinkedEntityNode | null>(nodes[0] ?? null);
  return (
    <section className="panel p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Linked Entity Graph</h2>
          <p className="mt-1 text-xs text-slate-400">Mock/demo telemetry unless explicitly labelled public evidence. Suspicious domains and ranges are defanged.</p>
        </div>
        <div className="flex gap-2 text-xs">
          {(["Low", "Medium", "High", "Critical"] as const).map((item) => <span key={item} className="flex items-center gap-1 text-slate-300"><span className="h-2 w-2 rounded-full" style={{ background: color[item] }} />{item}</span>)}
        </div>
      </div>
      <div className="grid gap-3 xl:grid-cols-[1fr_280px]">
        <svg viewBox="0 0 820 470" className="h-[360px] w-full rounded-md border border-line bg-[#07111f]">
          {edges.map((edge) => {
            const a = positions[edge.source];
            const b = positions[edge.target];
            if (!a || !b) return null;
            return <line key={edge.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#31516a" strokeWidth="2" />;
          })}
          {edges.map((edge) => {
            const a = positions[edge.source];
            const b = positions[edge.target];
            if (!a || !b) return null;
            return <text key={`${edge.id}-label`} x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 4} fill="#94a3b8" fontSize="10" textAnchor="middle">{edge.label}</text>;
          })}
          {nodes.map((node) => {
            const p = positions[node.id] ?? { x: 100, y: 100 };
            const active = selected?.id === node.id;
            return (
              <g key={node.id} onClick={() => setSelected(node)} className="cursor-pointer">
                <circle cx={p.x} cy={p.y} r={active ? 32 : 27} fill="#0b1b2d" stroke={color[node.risk_level]} strokeWidth={active ? 4 : 2} />
                <text x={p.x} y={p.y + 4} fill="#e2e8f0" fontSize="10" textAnchor="middle">{node.type.split("_")[0]}</text>
              </g>
            );
          })}
        </svg>
        <div className="rounded-md border border-line bg-panel2/70 p-4">
          <div className="text-sm font-semibold text-white">{selected?.label ?? "Select a node"}</div>
          <div className="mt-2 text-xs uppercase text-slate-500">{selected?.type}</div>
          <div className="mt-3 text-sm text-slate-300">{selected?.detail}</div>
          {selected && <div className="mt-4 space-y-2 text-sm"><Row a="Risk level" b={selected.risk_level} /><Row a="Evidence count" b={String(selected.evidence_count)} /><Row a="Origin" b={selected.is_mock ? "Mock/demo telemetry" : "Public evidence"} /></div>}
        </div>
      </div>
      <div className="mt-3 rounded-md border border-cyan/30 bg-cyan/10 p-3 text-sm text-cyan">
        3 organizations share admin-domain, payment, or device attributes in this demo cluster. This is mock telemetry for investigation workflow demonstration.
      </div>
    </section>
  );
}

function Row({ a, b }: { a: string; b: string }) {
  return <div className="flex justify-between gap-3 border-b border-line pb-2"><span className="text-slate-400">{a}</span><span className="text-white">{b}</span></div>;
}
