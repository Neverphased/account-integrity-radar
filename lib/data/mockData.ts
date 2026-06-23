import type { ApiUsageSignal, BillingSignal, IntegrityCase, LoginSignal, Organization, PublicEnrichmentResult, RecommendedAction, RiskBucket, VerificationDocument, WeeklySummary } from "@/lib/schema/types";
import { calculateRisk } from "@/lib/risk/riskScoring";

const baseNames = [
  "Northstar AI Solutions Ltd", "Nimbus Retail Group", "Vertex Digital Holdings", "Pinnacle Pay Solutions", "Bluebridge Media LLC",
  "Lumenix Labs", "Oceanic Imports GmbH", "Pioneer FinTech Ltd", "Global Supply Partners", "Axiom Marketplaces",
  "Cedarline Analytics", "Harbor Metrics", "Summit Robotics", "Brightpath Commerce", "Quartz Ledger",
  "Silvergate Studio", "Mosaic Data Works", "Evergreen Supply Co.", "Atlas Identity Systems", "Beacon Cloud Tools",
  "Ridgeway Health Tech", "Kestrel Finance", "Meridian App Labs", "Orchid Marketplace", "Prism Fulfillment",
  "Westport Digital", "Helio Retail Network", "NovaForge Systems", "Kepler API Services", "Trailhead Logistics",
  "UrbanNest Media", "Cobalt Pay Group", "Arbor Intelligence", "Monarch Data Exchange", "Sable Security Labs",
  "Riverstone Imports", "Fjordline Software", "Solace Market Group", "Vantage Device Cloud", "Copperfield Commerce",
  "Neon Harbor AI", "Peakline Research", "Oakbridge Platforms", "Terrace FinOps", "Marblehead Ventures",
  "Iris Support Systems", "Emberline Media", "OrbitPay Labs", "Crownwell Trading", "SignalBridge AI"
];

const jurisdictions = ["United Kingdom", "United States", "Germany", "Ireland", "Netherlands", "Canada", "Singapore", "France"];
const owners = ["Alex Thompson", "Sarah Lee", "James Wong", "Marta Chen", "Jordan Patel", "Ryan Walker"];
const accessTypes = ["Full Platform + API", "API Access Write", "Platform Access Admin", "API Access Read", "Billing Console", "Support Console"];
const statuses = ["active", "active", "active", "unverified", "inactive"];
const caseStatuses: IntegrityCase["case_status"][] = ["new", "in_review", "escalated", "monitoring"];
const severity = (value: RiskBucket) => value;
const documentStatus = (value: VerificationDocument["status"]) => value;
const enrichmentStatus = (value: PublicEnrichmentResult["status"]) => value;
const disposableDomains = ["tempmail[.]net", "maildrop[.]cc", "fast-inbox[.]example", "relaymail[.]invalid"];

function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 18);
}

function iso(daysAgo: number) {
  return new Date(Date.now() - daysAgo * 86400000).toISOString();
}

function action(score: number, i: number): RecommendedAction {
  if (score >= 88) return i % 2 ? "restrict_access" : "revoke_tokens";
  if (score >= 80) return "escalate_to_legal_or_compliance";
  if (score >= 70) return "request_more_verification";
  if (score >= 45) return "approve_with_monitoring";
  return "approve";
}

export const organizations: Organization[] = Array.from({ length: 50 }, (_, i) => {
  const name = baseNames[i];
  const domain = `${slug(name)}.${i % 5 === 0 ? "co.uk" : i % 3 === 0 ? "io" : "com"}`;
  return {
    id: `org-${String(i + 1).padStart(3, "0")}`,
    name,
    jurisdiction: jurisdictions[i % jurisdictions.length],
    company_number: `${14200000 + i * 137}`,
    company_status: statuses[i % statuses.length],
    created_at: iso(i % 7 === 0 ? 90 + i : 420 + i * 11),
    website_domain: domain,
    admin_email_domain: i % 6 === 0 ? disposableDomains[i % disposableDomains.length] : domain,
    registry_source: i % 2 ? "OpenCorporates" : "Companies House"
  };
});

export const integrityCases: IntegrityCase[] = Array.from({ length: 100 }, (_, i) => {
  const org = organizations[i % organizations.length];
  const risky = i % 4 === 0 || i < 12;
  const input = {
    organization_created_at: org.created_at,
    company_status: org.company_status,
    admin_email_domain: i === 0 ? "northstarai.co.uk" : org.admin_email_domain,
    website_domain: i === 0 ? "northstarai.co.uk" : org.website_domain,
    website_domain_age_days: i === 0 ? 410 : risky ? 35 + i : 640 + i,
    sanctions_or_watchlist_status: i % 17 === 0 ? "possible_match" as const : i % 11 === 0 ? "needs_review" as const : "no_match" as const,
    ownership_confidence: i === 0 ? 58 : risky ? 36 + (i % 24) : 72 + (i % 22),
    suspicious_login_signal: i === 0 || i % 3 === 0,
    api_usage_change_pct: i === 0 ? 312 : risky ? 195 + (i % 160) : 18 + (i % 90),
    billing_risk_signal: i % 5 === 0,
    impersonation_signal: i % 9 === 0,
    linked_account_cluster_size: i === 0 ? 8 : i % 8 === 0 ? 9 : 1 + (i % 5)
  };
  const risk = i === 0 ? { ...calculateRisk(input), score: 82, bucket: "High" as const } : calculateRisk(input);
  return {
    case_id: `HR-2025-06-${String(4821 + i).padStart(4, "0")}`,
    organization_name: org.name,
    account_owner: ["Daniel O'Connor", "Sarah Mitchell", "Priya Shah", "Owen Reed", "Nadia Kim"][i % 5],
    requested_access_type: accessTypes[i % accessTypes.length],
    account_created_at: iso(7 + i),
    organization_created_at: org.created_at,
    jurisdiction: org.jurisdiction,
    company_status: org.company_status,
    company_registry_source: org.registry_source,
    company_number: org.company_number,
    admin_email_domain: input.admin_email_domain,
    website_domain: input.website_domain,
    website_domain_age_days: input.website_domain_age_days,
    lei_found: i % 4 !== 0,
    ownership_confidence: input.ownership_confidence,
    sanctions_or_watchlist_status: input.sanctions_or_watchlist_status,
    login_geography_count: i === 0 ? 7 : 1 + (i % 9),
    suspicious_login_signal: input.suspicious_login_signal,
    api_usage_change_pct: input.api_usage_change_pct,
    billing_risk_signal: input.billing_risk_signal,
    impersonation_signal: input.impersonation_signal,
    linked_account_cluster_size: input.linked_account_cluster_size,
    risk_score: risk.score,
    risk_bucket: risk.bucket,
    risk_drivers: risk.drivers,
    analyst_rationale: `${org.name} shows ${risk.drivers.length} review signals including ${risk.drivers.slice(0, 3).map((d) => d.label.toLowerCase()).join(", ")}. Recommended action is based on transparent scoring and requires human approval before enforcement.`,
    recommended_action: i === 0 ? "escalate_to_legal_or_compliance" : action(risk.score, i),
    case_status: i % 7 === 0 ? caseStatuses[2] : i % 5 === 0 ? caseStatuses[3] : i % 3 === 0 ? caseStatuses[1] : caseStatuses[0],
    owner: owners[i % owners.length],
    created_at: iso(i + 2),
    updated_at: iso(i % 8),
    evidence_events: [
      { id: `ev-${i}-1`, occurred_at: iso(i + 1), title: "Unusual login geography", detail: "Login pattern spans multiple regions within a short window.", severity: severity(input.suspicious_login_signal ? "High" : "Low") },
      { id: `ev-${i}-2`, occurred_at: iso(i + 2), title: "API usage change detected", detail: `${input.api_usage_change_pct}% increase after onboarding.`, severity: severity(input.api_usage_change_pct > 180 ? "High" : "Medium") },
      { id: `ev-${i}-3`, occurred_at: iso(i + 4), title: "Verification evidence reviewed", detail: "Ownership and document evidence checked against internal policy.", severity: severity(input.ownership_confidence < 60 ? "Medium" : "Low") }
    ],
    verification_documents: ["Certificate of Incorporation", "Articles of Association", "Proof of Address", "Director ID / Passport", "Beneficial Ownership Declaration"].map((type, n) => ({
      id: `doc-${i}-${n}`,
      type,
      status: n < 3 ? documentStatus("uploaded") : n === 3 ? documentStatus("pending") : documentStatus("requested"),
      received_at: n < 3 ? iso(5 + n) : undefined
    })),
    ownership_structure: [
      { id: `own-${i}-1`, name: `${org.name.split(" ")[0]} Holdings Ltd`, jurisdiction: "UK", ownership_pct: 70, entity_type: "company" as const, confidence: input.ownership_confidence },
      { id: `own-${i}-2`, name: "Sarah Mitchell", jurisdiction: "UK", ownership_pct: 20, entity_type: "person" as const, confidence: input.ownership_confidence - 8 },
      { id: `own-${i}-3`, name: "Kepler Ventures LP", jurisdiction: "Cayman Islands", ownership_pct: 10, entity_type: "partnership" as const, confidence: input.ownership_confidence - 18 }
    ],
    public_enrichment: [
      { source: org.registry_source, status: enrichmentStatus("mock"), summary: `${org.company_status} company profile returned from mock registry data.`, checked_at: iso(1) },
      { source: "OpenSanctions", status: input.sanctions_or_watchlist_status === "no_match" ? enrichmentStatus("mock") : enrichmentStatus("needs_review"), summary: input.sanctions_or_watchlist_status.replaceAll("_", " "), checked_at: iso(1) }
    ]
  };
}).sort((a, b) => b.risk_score - a.risk_score);

export const weeklySummaries: WeeklySummary[] = Array.from({ length: 12 }, (_, i) => ({
  week_start: iso((11 - i) * 7),
  accounts_reviewed: 920000 + i * 29800,
  organizations_reviewed: 12700 + i * 548,
  high_risk_organizations: 260 + i * 14,
  escalated_cases: 120 + i * 10,
  restricted_or_suspended: 1050 + i * 72,
  low_risk: 702000 + i * 6650,
  medium_risk: 251000 + i * 3400,
  high_risk: 82000 + i * 920,
  critical_risk: 27000 + i * 520,
  api_abuse: 191000 + i * 7200,
  access_abuse: 326000 + i * 6150,
  account_legitimacy: 505000 + i * 5300
}));

export const apiSignals: ApiUsageSignal[] = Array.from({ length: 30 }, (_, i) => ({
  id: `api-${i + 1}`,
  organization_name: organizations[i % 50].name,
  signal: ["Token Sharing", "Rapid Key Creation", "Elevated Endpoint Usage", "High-Privilege Scope", "Unusual Write Burst"][i % 5],
  usage_change_pct: 80 + i * 17,
  token_scope: ["All / Full Access", "Write / Modify", "Read / List", "Billing / Usage"][i % 4],
  risk_score: Math.min(99, 58 + i),
  observed_at: iso(i)
}));

export const loginSignals: LoginSignal[] = Array.from({ length: 30 }, (_, i) => ({
  id: `login-${i + 1}`,
  organization_name: organizations[(i * 2) % 50].name,
  geography: ["Lagos, Nigeria", "Sao Paulo, Brazil", "Singapore", "Dublin, Ireland", "Ashburn, US", "Frankfurt, Germany"][i % 6],
  signal: ["Impossible Travel", "Proxy/VPN Pattern", "New Country Login", "Multiple Failed MFA", "Credential Stuffing Pattern"][i % 5],
  risk_score: Math.min(98, 54 + i),
  observed_at: iso(i)
}));

export const billingSignals: BillingSignal[] = Array.from({ length: 20 }, (_, i) => ({
  id: `bill-${i + 1}`,
  organization_name: organizations[(i * 3) % 50].name,
  signal: ["Payment instrument mismatch", "Chargeback velocity", "Failed authorization burst", "High refund pattern"][i % 4],
  amount_usd: 240 + i * 89,
  status: ["review", "failed", "chargeback", "watch"][i % 4] as BillingSignal["status"],
  observed_at: iso(i)
}));
