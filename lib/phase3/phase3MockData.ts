import { integrityCases } from "@/lib/data/mockData";
import type { IntegrityCase, RecommendedAction, RiskBucket } from "@/lib/schema/types";
import type { AuditEvent, CalibrationRecord, CaseInvestigation, ControlSimulationResult, DecisionMatrixInput, EscalationStep, LinkedEntityEdge, LinkedEntityNode } from "@/lib/phase3/phase3Types";
import { explainRiskScore } from "@/lib/risk/explainRiskScore";
import { evaluateDecision } from "@/lib/decision/decisionMatrix";
import { recommendPlaybooks } from "@/lib/playbooks/playbookLibrary";

function iso(daysAgo: number, hoursAgo = 0) {
  return new Date(Date.now() - daysAgo * 86400000 - hoursAgo * 3600000).toISOString();
}

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function riskLevel(score: number): RiskBucket {
  if (score >= 85) return "Critical";
  if (score >= 70) return "High";
  if (score >= 40) return "Medium";
  return "Low";
}

function makeGraph(c: IntegrityCase): { nodes: LinkedEntityNode[]; edges: LinkedEntityEdge[] } {
  const org = slug(c.organization_name);
  const nodes: LinkedEntityNode[] = [
    { id: "org", label: c.organization_name, type: "organization", risk_level: c.risk_bucket, is_mock: true, evidence_count: 9, detail: "Fictional organization under demo review." },
    { id: "account", label: c.account_owner, type: "account", risk_level: c.risk_bucket, is_mock: true, evidence_count: 5, detail: "Mock account owner associated with access request." },
    { id: "email", label: c.admin_email_domain, type: "email_domain", risk_level: c.admin_email_domain.includes(c.website_domain) ? "Low" : "High", is_mock: true, evidence_count: 3, detail: "Admin email domain from mock onboarding telemetry." },
    { id: "domain", label: c.website_domain, type: "domain", risk_level: c.website_domain_age_days < 180 ? "High" : "Medium", is_mock: true, evidence_count: 4, detail: "Website domain from mock verification profile." },
    { id: "token", label: "tok_live_8f3...demo", type: "api_token", risk_level: c.api_usage_change_pct > 180 ? "High" : "Medium", is_mock: true, evidence_count: 6, detail: "Defanged mock token identifier with elevated scope." },
    { id: "payment", label: "card_fingerprint_demo_42", type: "payment_instrument", risk_level: c.billing_risk_signal ? "High" : "Low", is_mock: true, evidence_count: 2, detail: "Mock payment instrument fingerprint; no real payment data." },
    { id: "ip", label: "203.0.113[.]0/24", type: "ip_range", risk_level: c.suspicious_login_signal ? "High" : "Medium", is_mock: true, evidence_count: 7, detail: "Documentation-range IP shown as defanged mock telemetry." },
    { id: "device", label: "device_fp_demo_a19", type: "device", risk_level: c.linked_account_cluster_size >= 6 ? "High" : "Medium", is_mock: true, evidence_count: 4, detail: "Mock shared device fingerprint." },
    { id: "owner", label: c.ownership_structure[1]?.name ?? "Beneficial owner", type: "person_or_owner", risk_level: c.ownership_confidence < 60 ? "Medium" : "Low", is_mock: true, evidence_count: 3, detail: "Fictional ownership entity used for demo workflow." },
    { id: "ticket", label: "SUP-2025-1842", type: "support_ticket", risk_level: "Medium", is_mock: true, evidence_count: 2, detail: "Mock support escalation requesting faster access review." },
    { id: "related", label: `${org}-related-case`, type: "case", risk_level: "High", is_mock: true, evidence_count: 3, detail: "Mock related case in same linked-account cluster." }
  ];
  const edges: LinkedEntityEdge[] = [
    { id: "e1", source: "account", target: "org", type: "administers", label: "administers" },
    { id: "e2", source: "org", target: "domain", type: "shares_domain", label: "submitted website" },
    { id: "e3", source: "account", target: "email", type: "administers", label: "admin email" },
    { id: "e4", source: "token", target: "account", type: "token_used_by", label: "token used by" },
    { id: "e5", source: "payment", target: "org", type: "shares_payment_method", label: "payment link" },
    { id: "e6", source: "ip", target: "account", type: "shares_ip_range", label: "login IP range" },
    { id: "e7", source: "device", target: "related", type: "shares_device", label: "shared device" },
    { id: "e8", source: "owner", target: "org", type: "owns", label: "ownership claim" },
    { id: "e9", source: "ticket", target: "org", type: "support_escalation", label: "support escalation" },
    { id: "e10", source: "related", target: "org", type: "related_case", label: "related case" }
  ];
  return { nodes, edges };
}

function decisionInput(c: IntegrityCase, score: number): DecisionMatrixInput {
  return {
    final_demo_risk_score: score,
    registry_confidence: c.public_enrichment[0]?.status === "mock" ? 72 : 80,
    ownership_confidence: c.ownership_confidence,
    account_access_score: c.suspicious_login_signal ? 78 : 28,
    api_abuse_score: c.api_usage_change_pct >= 180 ? 82 : 24,
    billing_risk_score: c.billing_risk_signal ? 64 : 8,
    compliance_review_score: c.sanctions_or_watchlist_status === "no_match" ? 0 : 76,
    customer_tier: c.case_id.endsWith("4821") ? "Enterprise Trial" : "Growth",
    requested_access_type: c.requested_access_type,
    evidence_completeness: Math.max(35, c.ownership_confidence + 12),
    appeal_status: c.case_id.endsWith("4821") ? "received" : "not_received"
  };
}

function workflow(c: IntegrityCase): EscalationStep[] {
  return [
    { status: "New", current_owner: "System", sla_clock: "completed", next_required_action: "Create case from risk signals", escalation_partner: "Support", handoff_notes: "Case generated from mock telemetry.", state: "completed" },
    { status: "In Review", current_owner: c.owner, sla_clock: "1h 18m elapsed", next_required_action: "Validate evidence bundle", escalation_partner: "Support", handoff_notes: "Analyst reviewing reason codes and evidence graph.", state: "completed" },
    { status: "Compliance Review", current_owner: "Compliance queue", sla_clock: "due in 5h", next_required_action: "Review possible screening and ownership evidence", escalation_partner: "Compliance", handoff_notes: "Possible matches require trained compliance review.", state: "current" },
    { status: "Restricted Pending Evidence", current_owner: c.owner, sla_clock: "pending customer response", next_required_action: "Request beneficial ownership documentation", escalation_partner: "Support", handoff_notes: "Restrict sensitive access while evidence is incomplete.", state: "pending" },
    { status: "Approved with Monitoring", current_owner: "Integrity Operations", sla_clock: "after evidence clearance", next_required_action: "Set monitoring window", escalation_partner: "Product", handoff_notes: "Only after verification clears.", state: "pending" }
  ];
}

function audits(c: IntegrityCase, reasonCodes: string[]): AuditEvent[] {
  const base: AuditEvent[] = [
    { event_id: `${c.case_id}-audit-1`, case_id: c.case_id, timestamp: iso(2, 4), actor: "Risk Scoring Service", actor_role: "System", event_type: "case_created", previous_status: undefined, new_status: "New", decision: undefined, reason_codes: reasonCodes.slice(0, 3), evidence_referenced: ["mock login telemetry", "mock API telemetry"], customer_impact: "Access request pending review", escalation_path: undefined, note: "Case created from mock internal telemetry.", is_system_generated: true },
    { event_id: `${c.case_id}-audit-2`, case_id: c.case_id, timestamp: iso(2, 1), actor: "Registry Adapter", actor_role: "System", event_type: "registry_checked", previous_status: "New", new_status: "In Review", decision: undefined, reason_codes: ["REG_RECENT_INC"], evidence_referenced: ["mock registry enrichment"], customer_impact: "No customer-facing action", escalation_path: undefined, note: "Mock registry evidence attached separately from internal telemetry.", is_system_generated: true },
    { event_id: `${c.case_id}-audit-3`, case_id: c.case_id, timestamp: iso(1, 8), actor: c.owner, actor_role: "Integrity Operations Analyst", event_type: "decision_recommended", previous_status: "In Review", new_status: "Compliance Review", decision: "Restrict access and request more verification", reason_codes: reasonCodes, evidence_referenced: ["reason codes", "linked entity graph", "verification documents"], customer_impact: "Medium friction; safety review prioritized", escalation_path: "Compliance", note: "Human review required before durable enforcement.", is_system_generated: false },
    { event_id: `${c.case_id}-audit-4`, case_id: c.case_id, timestamp: iso(0, 9), actor: "Support", actor_role: "Support Specialist", event_type: "verification_requested", previous_status: "Compliance Review", new_status: "Waiting on Customer", decision: "Request more verification", reason_codes: ["REG_RECENT_INC", "DOM_EMAIL_MISMATCH"], evidence_referenced: ["ownership evidence", "domain consistency"], customer_impact: "Customer asked for documents", escalation_path: "Support", note: "Verification request sent with neutral language.", is_system_generated: false },
    { event_id: `${c.case_id}-audit-5`, case_id: c.case_id, timestamp: iso(0, 3), actor: "Customer", actor_role: "Account Owner", event_type: "appeal_received", previous_status: "Waiting on Customer", new_status: "In Review", decision: undefined, reason_codes: ["ANALYST_ADJUSTMENT"], evidence_referenced: ["beneficial ownership document"], customer_impact: "Re-review opened", escalation_path: "Integrity Operations", note: "Appeal package received for re-review.", is_system_generated: false }
  ];
  return base;
}

export function getInvestigationCase(caseId?: string): CaseInvestigation {
  const normalizedId = caseId?.replace("HR-2025-05-", "HR-2025-06-");
  const c = integrityCases.find((item) => item.case_id === normalizedId) ?? integrityCases.find((item) => item.organization_name === "Northstar AI Solutions Ltd") ?? integrityCases[0];
  const explanation = explainRiskScore(c);
  const displayScore = c.organization_name === "Northstar AI Solutions Ltd" ? 87 : Math.max(c.risk_score, explanation.score);
  const displayBucket = riskLevel(displayScore);
  const matrixInput = decisionInput(c, displayScore);
  const matrix = c.organization_name === "Northstar AI Solutions Ltd"
    ? {
        ...evaluateDecision(matrixInput),
        primary_action: "restrict_access" as RecommendedAction,
        recommended_actions: ["restrict_access", "request_more_verification", "escalate_to_legal_or_compliance"] as RecommendedAction[],
        rationale: ["High demo risk score with API velocity, login geography, ownership confidence, and linked-cluster signals.", "Restrict sensitive access while requesting more verification and escalating possible compliance review."]
      }
    : evaluateDecision(matrixInput);
  const graph = makeGraph(c);
  const playbooks = recommendPlaybooks(explanation.reason_codes);
  return {
    base_case: { ...c, risk_score: displayScore, risk_bucket: displayBucket },
    priority: displayBucket,
    assigned_owner: c.owner,
    opened_at: c.created_at,
    age: "2d 4h",
    sla_due_at: iso(-1),
    sla_status: displayScore >= 85 ? "at_risk" : "on_track",
    time_in_queue: "9h 42m",
    next_action_due: "Compliance review due today",
    current_queue: "Compliance Review",
    next_required_action: "Restrict sensitive access, request beneficial ownership evidence, and record compliance review outcome.",
    reason_codes: explanation.reason_codes,
    risk_score_override: displayScore,
    linked_entities: graph.nodes,
    linked_entity_edges: graph.edges,
    audit_events: audits(c, explanation.reason_codes.map((code) => code.code)),
    escalation_workflow: workflow(c),
    decision_matrix_input: matrixInput,
    decision_matrix_result: matrix,
    customer_impact: {
      customer_tier: c.organization_name === "Northstar AI Solutions Ltd" ? "Enterprise Trial" : "Growth",
      account_type: "Business API access",
      requested_access: c.requested_access_type,
      potential_revenue_impact: c.organization_name === "Northstar AI Solutions Ltd" ? "Medium" : "Low",
      customer_friction_if_restricted: "Medium",
      abuse_impact_if_approved: displayScore >= 70 ? "High" : "Medium",
      support_sensitivity: "Customer is in onboarding and may need coordinated messaging.",
      sales_owner: "Maya Rodriguez",
      recommended_comms_path: "Sales + Support + Compliance alignment",
      customer_message_needed: true,
      internal_alignment_needed: true
    },
    appeal_review: {
      original_decision: "Restricted Access",
      appeal_status: "received",
      appeal_received_at: iso(0, 3),
      new_evidence_submitted: ["Beneficial ownership document", "Corporate email domain proof"],
      reviewer: "Jordan Patel",
      re_review_recommendation: "Move from restrict to approve with monitoring if ownership confidence improves above 75%.",
      decision_changed: true,
      final_decision: "Approve with Monitoring pending compliance clearance",
      rationale: "Ownership evidence improved, but API velocity and linked-cluster monitoring remain required."
    },
    related_cases: integrityCases.filter((item) => item.case_id !== c.case_id).slice(0, 4).map((item) => item.case_id),
    playbook_recommendations: playbooks.length ? playbooks : []
  };
}

export const calibrationRecords: CalibrationRecord[] = Array.from({ length: 12 }, (_, i) => ({
  case_id: integrityCases[i]?.case_id ?? `HR-2025-06-${4821 + i}`,
  original_decision: ["Restrict Access", "Request More Verification", "Approve with Monitoring", "Escalate to Compliance"][i % 4],
  QA_decision: i % 5 === 0 ? "Approve with Monitoring" : ["Restrict Access", "Request More Verification", "Approve with Monitoring", "Escalate to Compliance"][i % 4],
  agreement: i % 5 === 0 ? "needs_guidance_update" : i % 4 === 0 ? "disagree" : "agree",
  reason_for_difference: i % 5 === 0 ? "New ownership evidence was under-weighted in original review." : "Decision aligned with current guidance.",
  reviewer: ["Nadia Kim", "Jordan Patel", "Sarah Lee", "Alex Thompson"][i % 4],
  queue: ["Compliance Review", "Security Review", "Monitoring", "High-Risk Queue"][i % 4],
  lesson_learned: i % 5 === 0 ? "Update review guidance for beneficial ownership documents." : "Continue current evidence weighting."
}));

export const controlSimulationResults: ControlSimulationResult[] = [
  { control: "Require step-up verification for API limit increases", high_risk_approvals_reduced: 18, manual_review_volume_added: 42, estimated_customer_friction: "Medium", expected_abuse_reduction: 24, estimated_sla_impact: "+18m median review time" },
  { control: "Block disposable admin domains", high_risk_approvals_reduced: 12, manual_review_volume_added: 21, estimated_customer_friction: "Low", expected_abuse_reduction: 16, estimated_sla_impact: "+7m median review time" },
  { control: "Require verified company domain for enterprise access", high_risk_approvals_reduced: 15, manual_review_volume_added: 34, estimated_customer_friction: "Medium", expected_abuse_reduction: 20, estimated_sla_impact: "+14m median review time" },
  { control: "Manual review for recent companies requesting high API limits", high_risk_approvals_reduced: 22, manual_review_volume_added: 51, estimated_customer_friction: "Medium", expected_abuse_reduction: 29, estimated_sla_impact: "+25m median review time" }
];
