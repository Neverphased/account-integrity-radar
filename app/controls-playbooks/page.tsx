import { AppShell } from "@/components/layout/AppShell";
import { SectionCard } from "@/components/cards/SectionCard";
import { ControlImpactSimulator } from "@/components/controls/ControlImpactSimulator";
import { playbookLibrary } from "@/lib/playbooks/playbookLibrary";

const sections = {
  "Verification Controls": ["Step-up organization verification before API limit increases", "Require beneficial ownership declaration when ownership confidence is low", "Re-check company status and domain age before approval"],
  "Account Access Controls": ["Step-up verification for risky sign-ins", "Session revocation after impossible-travel detection", "Restrict admin actions while review is pending"],
  "API Abuse Controls": ["Token rotation for suspected sharing", "Rate limits on sensitive endpoints", "Scope reduction for newly created or exposed tokens"],
  "Billing Risk Controls": ["Payment instrument risk monitoring", "Velocity checks for failed authorizations and refunds", "Manual review for mismatched billing identity"],
  "Compliance Escalation Controls": ["Sanctions/compliance review escalation", "Legal hold notes for possible watchlist matches", "Documented human approval before irreversible enforcement"],
  "Human-in-the-loop Review Steps": ["Validate evidence bundle", "Record analyst rationale", "Choose approve, monitor, restrict, suspend, or escalate"],
  "Automation Opportunities": ["Linked-account clustering", "Risk-driver trend alerts", "Support escalation playbook and sales/customer comms review path"]
};

export default function ControlsPlaybooks() {
  return (
    <AppShell title="Controls & Playbooks" subtitle="Practical defensive controls that convert risk signals into accountable actions.">
      <div className="mb-3"><ControlImpactSimulator /></div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {Object.entries(sections).map(([title, items]) => (
          <SectionCard key={title} title={title}>
            <div className="space-y-3">
              {items.map((item) => <div key={item} className="rounded-md border border-line bg-panel2/70 p-3 text-sm text-slate-200">{item}</div>)}
            </div>
          </SectionCard>
        ))}
      </div>
      <div className="mt-3">
        <SectionCard title="Playbook Recommendation Library">
          <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
            {playbookLibrary.map((playbook) => (
              <div key={playbook.playbook_id} className="rounded-md border border-line bg-panel2/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">{playbook.name}</div>
                    <div className="mt-1 text-xs text-slate-400">{playbook.owning_team} - {playbook.risk_type}</div>
                  </div>
                  <span className="chip border-cyan/40 text-cyan">{playbook.severity}</span>
                </div>
                <div className="mt-3 text-xs uppercase text-slate-500">Trigger conditions</div>
                <div className="mt-2 space-y-1 text-sm text-slate-300">{playbook.trigger_conditions.map((item) => <div key={item}>{item}</div>)}</div>
                <div className="mt-3 text-xs uppercase text-slate-500">Automation opportunities</div>
                <div className="mt-2 space-y-1 text-sm text-teal">{playbook.automation_opportunities.map((item) => <div key={item}>{item}</div>)}</div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </AppShell>
  );
}
