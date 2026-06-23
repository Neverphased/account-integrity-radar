import type { IntegrityCase } from "@/lib/schema/types";
import type { ReasonCode } from "@/lib/phase3/phase3Types";

export function buildReasonCodes(c: IntegrityCase): ReasonCode[] {
  const codes: ReasonCode[] = [];
  if (c.website_domain_age_days < 365) {
    codes.push({
      code: "REG_RECENT_INC",
      label: "Company recently incorporated",
      description: "The mock case profile indicates a recently incorporated organization. This is a neutral verification signal.",
      score_impact: 20,
      category: "registry_legitimacy",
      evidence_source: "mock_internal_telemetry",
      evidence_type: "mock registry profile",
      confidence: 0.78,
      is_mock_signal: true,
      mitigation: "Confirm public registry profile and collect current verification documents."
    });
  }
  if (!c.admin_email_domain.includes(c.website_domain.replace(/^www\./, ""))) {
    codes.push({
      code: "DOM_EMAIL_MISMATCH",
      label: "Admin email domain mismatch",
      description: "The admin email domain does not align with the submitted website domain in mock telemetry.",
      score_impact: 15,
      category: "registry_legitimacy",
      evidence_source: "mock_internal_telemetry",
      evidence_type: "domain consistency",
      confidence: 0.82,
      is_mock_signal: true,
      mitigation: "Verify a corporate email domain or request domain-control proof."
    });
  }
  if (c.api_usage_change_pct >= 180) {
    codes.push({
      code: "API_SPIKE_POST_ONBOARDING",
      label: "API usage spike after onboarding",
      description: "Mock internal telemetry shows a sharp increase in API usage shortly after onboarding.",
      score_impact: 15,
      category: "api_abuse",
      evidence_source: "mock_internal_telemetry",
      evidence_type: "API usage velocity",
      confidence: 0.87,
      is_mock_signal: true,
      mitigation: "Review endpoint mix, token scopes, and velocity after rate-limit review."
    });
  }
  if (c.suspicious_login_signal) {
    codes.push({
      code: "ACCESS_GEO_ANOMALY",
      label: "Suspicious login geography",
      description: "Mock telemetry shows geographically dispersed login activity within a short review window.",
      score_impact: 15,
      category: "account_access",
      evidence_source: "mock_internal_telemetry",
      evidence_type: "login signal",
      confidence: 0.8,
      is_mock_signal: true,
      mitigation: "Successful step-up verification and clean session history would reduce concern."
    });
  }
  if (c.billing_risk_signal) {
    codes.push({
      code: "BILLING_RISK_PRESENT",
      label: "Billing risk signal",
      description: "Mock billing telemetry indicates payment instrument or billing velocity review is needed.",
      score_impact: 10,
      category: "billing_risk",
      evidence_source: "mock_internal_telemetry",
      evidence_type: "billing signal",
      confidence: 0.7,
      is_mock_signal: true,
      mitigation: "Clean payment history for 30 days would reduce this score component."
    });
  }
  if (c.linked_account_cluster_size >= 6) {
    codes.push({
      code: "LINKED_CLUSTER",
      label: "Linked account cluster",
      description: "Mock linked-entity telemetry shows a cluster sharing attributes across accounts.",
      score_impact: 10,
      category: "linked_entity",
      evidence_source: "mock_internal_telemetry",
      evidence_type: "linked entity graph",
      confidence: 0.76,
      is_mock_signal: true,
      mitigation: "Resolve shared payment, device, and domain links or move cluster to monitoring."
    });
  }
  if (c.sanctions_or_watchlist_status !== "no_match") {
    codes.push({
      code: "COMPLIANCE_REVIEW_REQUIRED",
      label: "Possible screening review",
      description: "Mock screening status requires trained compliance review. It is not an enforcement decision.",
      score_impact: 20,
      category: "compliance_review",
      evidence_source: "mock_internal_telemetry",
      evidence_type: "mock compliance screening",
      confidence: 0.65,
      is_mock_signal: true,
      mitigation: "Document compliance review outcome and remove this component if cleared."
    });
  }
  codes.push({
    code: "ANALYST_ADJUSTMENT",
    label: "Analyst adjustment",
    description: "Small demo adjustment captures unresolved evidence quality concerns pending human review.",
    score_impact: 2,
    category: "analyst_adjustment",
    evidence_source: "analyst_generated_demo",
    evidence_type: "analyst rationale",
    confidence: 0.6,
    is_mock_signal: true,
    mitigation: "Close evidence gaps and record reviewer rationale."
  });
  return codes;
}
