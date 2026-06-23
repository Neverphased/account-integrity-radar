import type { DecisionMatrixInput, DecisionMatrixResult } from "@/lib/phase3/phase3Types";

export function evaluateDecision(input: DecisionMatrixInput): DecisionMatrixResult {
  const rationale: string[] = [];
  const alternatives: DecisionMatrixResult["alternative_actions"] = ["request_more_verification", "approve_with_monitoring"];

  if (input.compliance_review_score >= 70) {
    return {
      primary_action: "escalate_to_legal_or_compliance",
      recommended_actions: ["restrict_access", "request_more_verification", "escalate_to_legal_or_compliance"],
      rationale: ["Compliance review score is elevated; possible matches require trained compliance review.", "Access should remain restricted while evidence is completed."],
      alternative_actions: ["approve_with_monitoring", "escalate_to_security"],
      evidence_that_would_change_decision: ["Documented compliance clearance", "Verified beneficial ownership package", "Registry match confidence above 85%"],
      human_review_required: true
    };
  }

  if (input.final_demo_risk_score >= 85 || (input.account_access_score >= 70 && input.api_abuse_score >= 70)) {
    rationale.push("High combined account access and API abuse signal strength.");
    rationale.push("Restricting access limits potential platform exposure while review continues.");
    return {
      primary_action: "restrict_access",
      recommended_actions: ["restrict_access", "revoke_tokens", "request_more_verification"],
      rationale,
      alternative_actions: alternatives,
      evidence_that_would_change_decision: ["Successful step-up verification", "Token rotation completed", "API velocity normal for 7 days"],
      human_review_required: true
    };
  }

  if (input.final_demo_risk_score >= 40 || input.ownership_confidence < 65 || input.evidence_completeness < 70) {
    return {
      primary_action: "request_more_verification",
      recommended_actions: ["request_more_verification", "approve_with_monitoring"],
      rationale: ["Evidence is incomplete or medium risk; request more verification before expanding access."],
      alternative_actions: ["restrict_access", "escalate_to_sales_or_support"],
      evidence_that_would_change_decision: ["Beneficial ownership verified", "Corporate email domain verified", "Clean billing history for 30 days"],
      human_review_required: true
    };
  }

  return {
    primary_action: "approve",
    recommended_actions: ["approve"],
    rationale: ["Low demo risk score with sufficient verification evidence."],
    alternative_actions: ["approve_with_monitoring"],
    evidence_that_would_change_decision: ["New linked-cluster signal", "New compliance review signal", "Payment risk signal"],
    human_review_required: true
  };
}
