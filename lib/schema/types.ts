export type RiskBucket = "Low" | "Medium" | "High" | "Critical";
export type RecommendedAction =
  | "approve"
  | "approve_with_monitoring"
  | "request_more_verification"
  | "restrict_access"
  | "suspend_account"
  | "revoke_tokens"
  | "escalate_to_legal_or_compliance"
  | "escalate_to_security"
  | "escalate_to_sales_or_support"
  | "monitor_cluster";

export type RiskDriver = {
  id: string;
  label: string;
  category: "Account Legitimacy" | "Access Abuse" | "API Abuse" | "Billing Risk" | "Compliance";
  severity: RiskBucket;
  points: number;
};

export type VerificationDocument = {
  id: string;
  type: string;
  status: "uploaded" | "pending" | "requested" | "failed";
  received_at?: string;
};

export type OwnershipEntity = {
  id: string;
  name: string;
  jurisdiction: string;
  ownership_pct: number;
  entity_type: "company" | "person" | "trust" | "partnership";
  confidence: number;
};

export type EvidenceEvent = {
  id: string;
  occurred_at: string;
  title: string;
  detail: string;
  severity: RiskBucket;
};

export type ApiUsageSignal = {
  id: string;
  organization_name: string;
  signal: string;
  usage_change_pct: number;
  token_scope: string;
  risk_score: number;
  observed_at: string;
};

export type LoginSignal = {
  id: string;
  organization_name: string;
  geography: string;
  signal: string;
  risk_score: number;
  observed_at: string;
};

export type BillingSignal = {
  id: string;
  organization_name: string;
  signal: string;
  amount_usd: number;
  status: "review" | "failed" | "chargeback" | "watch";
  observed_at: string;
};

export type PublicEnrichmentResult = {
  source: string;
  status: "mock" | "skipped" | "success" | "needs_review" | "error";
  summary: string;
  checked_at: string;
  raw?: unknown;
};

export type DataMode = "MOCK_MODE" | "LIVE_REGISTRY_MODE" | "HYBRID_MODE";

export type PublicRegistryLookupStatus =
  | "success"
  | "not_configured"
  | "not_found"
  | "rate_limited"
  | "upstream_error"
  | "invalid_input"
  | "mock_fallback"
  | "not_implemented_yet";

export type PublicRegistryPersonSummary = {
  name: string;
  role_or_kind: string;
  appointed_month?: string;
  status?: string;
  nationality_or_country?: string;
};

export type PublicRegistryEnrichment = {
  source_name: string;
  source_type: "public_registry" | "lei_registry" | "vat_registry" | "compliance_screening" | "domain_intelligence";
  fetched_at: string;
  lookup_status: PublicRegistryLookupStatus;
  verification_completeness_score?: number;
  match_confidence: number;
  submitted_name?: string;
  matched_name?: string;
  company_number?: string;
  company_status?: string;
  company_type?: string;
  date_of_creation?: string;
  company_age_days?: number;
  jurisdiction?: string;
  registered_office_address?: string;
  sic_codes?: string[];
  officers_count?: number;
  active_officers_count?: number;
  resigned_officers_count?: number;
  officer_summaries?: PublicRegistryPersonSummary[];
  psc_count?: number;
  psc_summary?: PublicRegistryPersonSummary[];
  psc_available: boolean;
  filing_history_available: boolean;
  source_reference?: string;
  warnings: string[];
  raw_snapshot_available: boolean;
};

export type RegistrySearchResult = {
  company_number: string;
  title: string;
  company_status?: string;
  company_type?: string;
  date_of_creation?: string;
  address_snippet?: string;
  match_confidence: number;
  source_name: string;
};

export type RegistryApiErrorCode =
  | "not_configured"
  | "not_found"
  | "rate_limited"
  | "upstream_error"
  | "invalid_input";

export type RegistryApiError = {
  ok: false;
  source: "companies_house";
  error_code: RegistryApiErrorCode;
  message: string;
  fallback_available: boolean;
};

export type RegistryApiSuccess<T> = {
  ok: true;
  source: "companies_house";
  data: T;
  fetched_at: string;
};

export type Organization = {
  id: string;
  name: string;
  jurisdiction: string;
  company_number: string;
  company_status: string;
  created_at: string;
  website_domain: string;
  admin_email_domain: string;
  registry_source: string;
};

export type Account = {
  id: string;
  organization_id: string;
  owner_name: string;
  requested_access_type: string;
  created_at: string;
  status: string;
};

export type IntegrityCase = {
  case_id: string;
  organization_name: string;
  account_owner: string;
  requested_access_type: string;
  account_created_at: string;
  organization_created_at: string;
  jurisdiction: string;
  company_status: string;
  company_registry_source: string;
  company_number: string;
  admin_email_domain: string;
  website_domain: string;
  website_domain_age_days: number;
  lei_found: boolean;
  ownership_confidence: number;
  sanctions_or_watchlist_status: "no_match" | "possible_match" | "needs_review";
  login_geography_count: number;
  suspicious_login_signal: boolean;
  api_usage_change_pct: number;
  billing_risk_signal: boolean;
  impersonation_signal: boolean;
  linked_account_cluster_size: number;
  risk_score: number;
  risk_bucket: RiskBucket;
  risk_drivers: RiskDriver[];
  analyst_rationale: string;
  recommended_action: RecommendedAction;
  case_status: "new" | "in_review" | "escalated" | "monitoring" | "closed";
  owner: string;
  created_at: string;
  updated_at: string;
  evidence_events: EvidenceEvent[];
  verification_documents: VerificationDocument[];
  ownership_structure: OwnershipEntity[];
  public_enrichment: PublicEnrichmentResult[];
};

export type WeeklySummary = {
  week_start: string;
  accounts_reviewed: number;
  organizations_reviewed: number;
  high_risk_organizations: number;
  escalated_cases: number;
  restricted_or_suspended: number;
  low_risk: number;
  medium_risk: number;
  high_risk: number;
  critical_risk: number;
  api_abuse: number;
  access_abuse: number;
  account_legitimacy: number;
};
