import type { IntegrityCase, RecommendedAction, RiskBucket } from "@/lib/schema/types";

export type ReasonCodeCategory =
  | "registry_legitimacy"
  | "ownership_structure"
  | "account_access"
  | "api_abuse"
  | "billing_risk"
  | "impersonation"
  | "compliance_review"
  | "linked_entity"
  | "analyst_adjustment";

export type ReasonCode = {
  code: string;
  label: string;
  description: string;
  score_impact: number;
  category: ReasonCodeCategory;
  evidence_source: "public_registry" | "mock_internal_telemetry" | "analyst_generated_demo";
  evidence_type: string;
  confidence: number;
  is_mock_signal: boolean;
  mitigation: string;
};

export type LinkedEntityNode = {
  id: string;
  label: string;
  type: "organization" | "account" | "domain" | "email_domain" | "api_token" | "payment_instrument" | "ip_range" | "device" | "person_or_owner" | "support_ticket" | "case";
  risk_level: RiskBucket;
  is_mock: boolean;
  evidence_count: number;
  detail: string;
};

export type LinkedEntityEdge = {
  id: string;
  source: string;
  target: string;
  type: "shares_domain" | "shares_payment_method" | "shares_ip_range" | "shares_device" | "owns" | "administers" | "requested_access" | "related_case" | "support_escalation" | "token_used_by";
  label: string;
};

export type AuditEventType =
  | "case_created"
  | "evidence_added"
  | "registry_checked"
  | "internal_signal_detected"
  | "risk_score_updated"
  | "analyst_note_added"
  | "decision_recommended"
  | "access_restricted"
  | "tokens_revoked"
  | "verification_requested"
  | "escalated_to_compliance"
  | "escalated_to_security"
  | "escalated_to_sales"
  | "customer_response_received"
  | "appeal_received"
  | "decision_overturned"
  | "case_closed";

export type AuditEvent = {
  event_id: string;
  case_id: string;
  timestamp: string;
  actor: string;
  actor_role: string;
  event_type: AuditEventType;
  previous_status?: string;
  new_status?: string;
  decision?: string;
  reason_codes: string[];
  evidence_referenced: string[];
  customer_impact?: string;
  escalation_path?: string;
  note: string;
  is_system_generated: boolean;
};

export type EscalationStep = {
  status: "New" | "In Review" | "Waiting on Customer" | "Waiting on Sales" | "Compliance Review" | "Security Review" | "Legal Review" | "Restricted Pending Evidence" | "Approved with Monitoring" | "Suspended" | "Closed";
  current_owner: string;
  sla_clock: string;
  next_required_action: string;
  escalation_partner: "Compliance" | "Legal" | "Security" | "Sales" | "Support" | "Product" | "Engineering";
  handoff_notes: string;
  state: "completed" | "current" | "pending";
};

export type DecisionMatrixInput = {
  final_demo_risk_score: number;
  registry_confidence: number;
  ownership_confidence: number;
  account_access_score: number;
  api_abuse_score: number;
  billing_risk_score: number;
  compliance_review_score: number;
  customer_tier: string;
  requested_access_type: string;
  evidence_completeness: number;
  appeal_status: string;
};

export type DecisionMatrixResult = {
  recommended_actions: RecommendedAction[];
  primary_action: RecommendedAction;
  rationale: string[];
  alternative_actions: RecommendedAction[];
  evidence_that_would_change_decision: string[];
  human_review_required: boolean;
};

export type Playbook = {
  playbook_id: string;
  name: string;
  risk_type: ReasonCodeCategory | "enterprise_review";
  trigger_conditions: string[];
  severity: RiskBucket;
  owning_team: string;
  escalation_partners: string[];
  steps: string[];
  customer_comms_guidance: string;
  evidence_required: string[];
  exit_criteria: string[];
  automation_opportunities: string[];
};

export type CustomerImpact = {
  customer_tier: string;
  account_type: string;
  requested_access: string;
  potential_revenue_impact: "Low" | "Medium" | "High";
  customer_friction_if_restricted: "Low" | "Medium" | "High";
  abuse_impact_if_approved: "Low" | "Medium" | "High";
  support_sensitivity: string;
  sales_owner: string;
  recommended_comms_path: string;
  customer_message_needed: boolean;
  internal_alignment_needed: boolean;
};

export type AppealReview = {
  original_decision: string;
  appeal_status: "not_received" | "received" | "in_review" | "resolved";
  appeal_received_at?: string;
  new_evidence_submitted: string[];
  reviewer: string;
  re_review_recommendation: string;
  decision_changed: boolean;
  final_decision: string;
  rationale: string;
};

export type CalibrationRecord = {
  case_id: string;
  original_decision: string;
  QA_decision: string;
  agreement: "agree" | "disagree" | "needs_guidance_update";
  reason_for_difference: string;
  reviewer: string;
  queue: string;
  lesson_learned: string;
};

export type CaseInvestigation = {
  base_case: IntegrityCase;
  priority: RiskBucket;
  assigned_owner: string;
  opened_at: string;
  age: string;
  sla_due_at: string;
  sla_status: "on_track" | "at_risk" | "breached";
  time_in_queue: string;
  next_action_due: string;
  current_queue: string;
  next_required_action: string;
  reason_codes: ReasonCode[];
  risk_score_override?: number;
  linked_entities: LinkedEntityNode[];
  linked_entity_edges: LinkedEntityEdge[];
  audit_events: AuditEvent[];
  escalation_workflow: EscalationStep[];
  decision_matrix_input: DecisionMatrixInput;
  decision_matrix_result: DecisionMatrixResult;
  customer_impact: CustomerImpact;
  appeal_review: AppealReview;
  related_cases: string[];
  playbook_recommendations: Playbook[];
};

export type ControlSimulationResult = {
  control: string;
  high_risk_approvals_reduced: number;
  manual_review_volume_added: number;
  estimated_customer_friction: "Low" | "Medium" | "High";
  expected_abuse_reduction: number;
  estimated_sla_impact: string;
};
