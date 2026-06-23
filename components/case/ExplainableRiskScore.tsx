import type { ReasonCode } from "@/lib/phase3/phase3Types";

const categoryLabel: Record<ReasonCode["category"], string> = {
  registry_legitimacy: "Registry legitimacy",
  ownership_structure: "Ownership structure",
  account_access: "Account access",
  api_abuse: "API abuse",
  billing_risk: "Billing risk",
  impersonation: "Impersonation",
  compliance_review: "Compliance review",
  linked_entity: "Linked entity",
  analyst_adjustment: "Analyst adjustment"
};

export function ExplainableRiskScore({ score, bucket, reasonCodes }: { score: number; bucket: string; reasonCodes: ReasonCode[] }) {
  return (
    <section className="panel p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm text-slate-400">Explainable Demo Risk Score</div>
          <div className="mt-1 text-5xl font-bold text-white">{score}</div>
          <div className="mt-1 text-sm text-flame">{bucket} - mock/demo internal telemetry</div>
        </div>
        <div className="max-w-md rounded-md border border-amber/40 bg-amber/10 p-3 text-sm text-amber">
          This score supports analyst review. It is not automated enforcement and must not be applied to real public registry records.
        </div>
      </div>
      <div className="mt-5 space-y-3">
        {reasonCodes.map((code) => (
          <div key={code.code} className="rounded-md border border-line bg-panel2/70 p-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-white">+{code.score_impact} {code.label}</div>
                <div className="mt-1 text-xs text-slate-400">{categoryLabel[code.category]} - confidence {Math.round(code.confidence * 100)}%</div>
              </div>
              <span className={code.is_mock_signal ? "chip border-amber/40 text-amber" : "chip border-cyan/40 text-cyan"}>{code.is_mock_signal ? "Mock/demo signal" : "Public evidence"}</span>
            </div>
            <p className="mt-2 text-sm leading-5 text-slate-300">{code.description}</p>
            <p className="mt-2 text-xs text-teal">What would reduce risk: {code.mitigation}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
