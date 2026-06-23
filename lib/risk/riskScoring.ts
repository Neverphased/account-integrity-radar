import type { IntegrityCase, PublicRegistryEnrichment, RiskBucket, RiskDriver } from "@/lib/schema/types";

type ScoreInput = Pick<
  IntegrityCase,
  | "organization_created_at"
  | "company_status"
  | "admin_email_domain"
  | "website_domain"
  | "website_domain_age_days"
  | "sanctions_or_watchlist_status"
  | "ownership_confidence"
  | "suspicious_login_signal"
  | "api_usage_change_pct"
  | "billing_risk_signal"
  | "impersonation_signal"
  | "linked_account_cluster_size"
>;

const driver = (id: string, label: string, category: RiskDriver["category"], severity: RiskBucket, points: number): RiskDriver => ({
  id,
  label,
  category,
  severity,
  points
});

export function getRiskBucket(score: number): RiskBucket {
  if (score >= 85) return "Critical";
  if (score >= 70) return "High";
  if (score >= 40) return "Medium";
  return "Low";
}

export function calculateRisk(input: ScoreInput): { score: number; bucket: RiskBucket; drivers: RiskDriver[] } {
  const drivers: RiskDriver[] = [];
  const incorporated = new Date(input.organization_created_at).getTime();
  const daysOld = Number.isFinite(incorporated) ? (Date.now() - incorporated) / 86400000 : 9999;
  const normalizedStatus = input.company_status.toLowerCase();

  if (daysOld < 365) drivers.push(driver("new-company", "Newly incorporated organization", "Account Legitimacy", "Medium", 20));
  if (["inactive", "dissolved", "unverified"].includes(normalizedStatus)) drivers.push(driver("status-risk", "Company status requires review", "Account Legitimacy", "High", 20));
  if (!input.admin_email_domain.includes(input.website_domain.replace(/^www\./, ""))) drivers.push(driver("domain-mismatch", "Admin email domain mismatch", "Account Legitimacy", "High", 15));
  if (input.website_domain_age_days < 180) drivers.push(driver("new-domain", "Very new website domain", "Account Legitimacy", "Medium", 15));
  if (input.sanctions_or_watchlist_status !== "no_match") drivers.push(driver("watchlist", "Sanctions screening needs review", "Compliance", "Critical", 20));
  if (input.ownership_confidence < 60) drivers.push(driver("ownership-low", "Low ownership confidence", "Account Legitimacy", "High", 15));
  if (input.suspicious_login_signal) drivers.push(driver("login-geo", "Suspicious login geography", "Access Abuse", "High", 15));
  if (input.api_usage_change_pct >= 180) drivers.push(driver("api-spike", "Sharp API usage increase", "API Abuse", "High", 15));
  if (input.billing_risk_signal) drivers.push(driver("billing-risk", "Billing or payment risk present", "Billing Risk", "Medium", 10));
  if (input.impersonation_signal) drivers.push(driver("impersonation", "Possible impersonation signal", "Account Legitimacy", "High", 10));
  if (input.linked_account_cluster_size >= 6) drivers.push(driver("cluster", "Large linked-account cluster", "Access Abuse", "Medium", 10));

  const score = Math.min(100, drivers.reduce((sum, item) => sum + item.points, 0));
  return { score, bucket: getRiskBucket(score), drivers };
}

export type DemoRiskComponents = {
  registry_legitimacy_score: number;
  account_access_score: number;
  api_abuse_score: number;
  billing_risk_score: number;
  compliance_review_score: number;
  final_demo_risk_score: number;
  bucket: RiskBucket;
  drivers: RiskDriver[];
};

export type RegistryEvidenceScore = {
  verification_completeness_score: number;
  registry_confidence: number;
  registry_warnings: string[];
};

export function calculateDemoRiskComponents(input: ScoreInput): DemoRiskComponents {
  const risk = calculateRisk(input);
  const hasRegistryStatusRisk = ["inactive", "dissolved", "unverified"].includes(input.company_status.toLowerCase());
  const registry_legitimacy_score = Math.min(
    100,
    (hasRegistryStatusRisk ? 20 : 0) +
      (input.website_domain_age_days < 180 ? 15 : 0) +
      (input.ownership_confidence < 60 ? 15 : 0) +
      (!input.admin_email_domain.includes(input.website_domain.replace(/^www\./, "")) ? 15 : 0)
  );
  const account_access_score = Math.min(100, (input.suspicious_login_signal ? 55 : 0) + (input.linked_account_cluster_size >= 6 ? 25 : 0));
  const api_abuse_score = Math.min(100, input.api_usage_change_pct >= 180 ? 70 : Math.round(input.api_usage_change_pct / 3));
  const billing_risk_score = input.billing_risk_signal ? 60 : 0;
  const compliance_review_score = input.sanctions_or_watchlist_status === "no_match" ? 0 : 75;

  return {
    registry_legitimacy_score,
    account_access_score,
    api_abuse_score,
    billing_risk_score,
    compliance_review_score,
    final_demo_risk_score: risk.score,
    bucket: risk.bucket,
    drivers: risk.drivers
  };
}

export function calculateRegistryEvidenceScore(input: PublicRegistryEnrichment): RegistryEvidenceScore {
  const warnings: string[] = [];
  let score = 0;

  if (input.lookup_status !== "success") warnings.push(input.lookup_status === "not_found" ? "company not found" : "registry lookup incomplete");
  if (input.matched_name || input.company_number) score += 20;
  if (input.company_status?.toLowerCase() === "active") score += 15;
  else if (input.company_status) warnings.push("company inactive/dissolved");
  if (input.date_of_creation) score += 10;
  if (input.company_age_days !== undefined && input.company_age_days < 180) warnings.push("very recently incorporated");
  if ((input.officers_count ?? 0) > 0) score += 10;
  else warnings.push("officer data unavailable");
  if (input.psc_available) score += 10;
  else warnings.push("PSC data unavailable");
  if (input.jurisdiction) score += 10;
  if ((input.match_confidence ?? 0) >= 75) score += 15;
  else if (input.submitted_name && input.matched_name) warnings.push("submitted name does not closely match registry name");
  if (input.registered_office_address) score += 5;
  if ((input.sic_codes?.length ?? 0) > 0) score += 5;

  const registry_confidence = Math.max(0, Math.min(100, input.match_confidence || score));
  return {
    verification_completeness_score: Math.min(100, score),
    registry_confidence,
    registry_warnings: [...new Set(warnings)]
  };
}
