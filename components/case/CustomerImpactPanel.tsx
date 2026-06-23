import type { CustomerImpact } from "@/lib/phase3/phase3Types";

export function CustomerImpactPanel({ impact }: { impact: CustomerImpact }) {
  return (
    <section className="panel p-4">
      <h2 className="text-sm font-semibold text-white">Customer Impact / Revenue Risk</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <Field label="Customer tier" value={impact.customer_tier} />
        <Field label="Account type" value={impact.account_type} />
        <Field label="Requested access" value={impact.requested_access} />
        <Field label="Revenue impact" value={impact.potential_revenue_impact} />
        <Field label="Customer friction if restricted" value={impact.customer_friction_if_restricted} />
        <Field label="Abuse impact if approved" value={impact.abuse_impact_if_approved} />
        <Field label="Sales owner" value={impact.sales_owner} />
        <Field label="Comms path" value={impact.recommended_comms_path} />
      </div>
      <p className="mt-4 rounded-md border border-cyan/30 bg-cyan/10 p-3 text-sm text-cyan">
        Safety and legitimacy come first. Customer impact is considered through cross-functional alignment, not used to bypass review.
      </p>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return <div className="rounded-md border border-line bg-panel2/60 p-3"><div className="text-xs text-slate-500">{label}</div><div className="mt-1 text-sm text-white">{value}</div></div>;
}
