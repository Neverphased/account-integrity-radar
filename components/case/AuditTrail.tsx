import type { AuditEvent } from "@/lib/phase3/phase3Types";

export function AuditTrail({ events }: { events: AuditEvent[] }) {
  return (
    <section className="panel p-4">
      <h2 className="text-sm font-semibold text-white">Decision Audit Trail</h2>
      <p className="mt-1 text-xs text-slate-400">All actions are logged for review, quality control, and appeal handling.</p>
      <div className="mt-4 space-y-3">
        {events.map((event) => (
          <div key={event.event_id} className="rounded-md border border-line bg-panel2/60 p-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-semibold text-white">{event.event_type.replaceAll("_", " ")}</div>
              <div className="text-xs text-slate-400">{new Date(event.timestamp).toLocaleString()}</div>
            </div>
            <div className="mt-1 text-xs text-slate-400">{event.actor} - {event.actor_role}</div>
            <p className="mt-2 text-sm text-slate-300">{event.note}</p>
            <div className="mt-3 grid gap-2 text-xs md:grid-cols-3">
              <Meta label="Status change" value={event.previous_status && event.new_status ? `${event.previous_status} -> ${event.new_status}` : event.new_status ?? "No change"} />
              <Meta label="Decision impact" value={event.decision ?? event.customer_impact ?? "Evidence update"} />
              <Meta label="Escalation" value={event.escalation_path ?? "None"} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">{event.reason_codes.map((code) => <span key={code} className="chip border-cyan/30 text-cyan">{code}</span>)}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return <div className="rounded border border-line bg-[#07111f] p-2"><div className="text-slate-500">{label}</div><div className="mt-1 text-slate-200">{value}</div></div>;
}
