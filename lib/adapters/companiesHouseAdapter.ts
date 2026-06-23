import type {
  IntegrityCase,
  PublicRegistryEnrichment,
  RegistryApiErrorCode,
  RegistrySearchResult
} from "@/lib/schema/types";
import type { EnrichmentAdapter } from "@/lib/adapters/types";
import { env, mockResult } from "@/lib/adapters/types";
import { calculateRegistryEvidenceScore } from "@/lib/risk/riskScoring";

const BASE_URL = "https://api.company-information.service.gov.uk";
const TIMEOUT_MS = 10000;

type CompaniesHouseError = {
  ok: false;
  error_code: RegistryApiErrorCode;
  message: string;
  fallback_available: true;
  status?: number;
};

type CompaniesHouseOk<T> = {
  ok: true;
  data: T;
};

type SearchItem = {
  company_number?: string;
  title?: string;
  company_status?: string;
  company_type?: string;
  date_of_creation?: string;
  address_snippet?: string;
};

type SearchResponse = {
  items?: SearchItem[];
};

type CompanyProfile = {
  company_name?: string;
  company_number?: string;
  company_status?: string;
  type?: string;
  date_of_creation?: string;
  jurisdiction?: string;
  registered_office_address?: Record<string, string | undefined>;
  sic_codes?: string[];
  links?: {
    filing_history?: string;
    persons_with_significant_control?: string;
    officers?: string;
  };
};

type OfficerItem = {
  name?: string;
  officer_role?: string;
  appointed_on?: string;
  resigned_on?: string;
  nationality?: string;
  country_of_residence?: string;
};

type OfficersResponse = {
  items?: OfficerItem[];
  total_results?: number;
  active_count?: number;
  resigned_count?: number;
};

type PscItem = {
  name?: string;
  kind?: string;
  notified_on?: string;
  ceased_on?: string;
  nationality?: string;
  country_of_residence?: string;
};

type PscResponse = {
  items?: PscItem[];
  total_results?: number;
};

type FilingHistoryResponse = {
  total_count?: number;
  items?: unknown[];
};

export type CompaniesHouseBundle = {
  submitted_name?: string;
  profile: CompanyProfile;
  officers?: OfficersResponse;
  psc?: PscResponse;
  filingHistory?: FilingHistoryResponse;
};

function apiKey() {
  return env("COMPANIES_HOUSE_API_KEY")?.trim();
}

function authHeader() {
  const key = apiKey();
  if (!key) return undefined;
  return `Basic ${Buffer.from(`${key}:`).toString("base64")}`;
}

function errorFromStatus(status: number, detail: string): CompaniesHouseError {
  if (status === 401 || status === 403) {
    return {
      ok: false,
      error_code: "upstream_error",
      message: "Companies House rejected the API key. Check that it is a REST API key and that any IP restrictions include this machine's current public IP.",
      fallback_available: true,
      status
    };
  }
  if (status === 404) return { ok: false, error_code: "not_found", message: detail, fallback_available: true, status };
  if (status === 429) return { ok: false, error_code: "rate_limited", message: "Companies House rate limit reached. Try again later.", fallback_available: true, status };
  if (status === 400) return { ok: false, error_code: "invalid_input", message: detail, fallback_available: true, status };
  return { ok: false, error_code: "upstream_error", message: detail, fallback_available: true, status };
}

async function chFetch<T>(path: string): Promise<CompaniesHouseOk<T> | CompaniesHouseError> {
  const header = authHeader();
  if (!header) {
    return {
      ok: false,
      error_code: "not_configured",
      message: "Companies House API key not configured. Add COMPANIES_HOUSE_API_KEY to .env.local.",
      fallback_available: true
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      headers: {
        Authorization: header,
        Accept: "application/json",
        "User-Agent": "Account Integrity Radar localhost demo"
      },
      cache: "no-store",
      signal: controller.signal
    });

    if (!response.ok) {
      return errorFromStatus(response.status, `Companies House returned HTTP ${response.status}.`);
    }

    return { ok: true, data: (await response.json()) as T };
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    return {
      ok: false,
      error_code: "upstream_error",
      message: aborted ? "Companies House request timed out." : "Companies House request failed.",
      fallback_available: true
    };
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeWhitespace(value?: string) {
  return value?.replace(/\s+/g, " ").trim();
}

function monthOnly(date?: string) {
  if (!date) return undefined;
  return /^\d{4}-\d{2}/.test(date) ? date.slice(0, 7) : undefined;
}

function compactAddress(address?: Record<string, string | undefined>) {
  if (!address) return undefined;
  return [address.region, address.country].filter(Boolean).join(", ") || address.locality || address.postal_code;
}

function daysSince(date?: string) {
  if (!date) return undefined;
  const parsed = new Date(date).getTime();
  if (!Number.isFinite(parsed)) return undefined;
  return Math.max(0, Math.floor((Date.now() - parsed) / 86400000));
}

function nameConfidence(submitted?: string, matched?: string) {
  if (!submitted || !matched) return matched ? 85 : 0;
  const clean = (value: string) => value.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\b(ltd|limited|plc|llp|uk)\b/g, "").trim();
  const a = new Set(clean(submitted).split(/\s+/).filter(Boolean));
  const b = new Set(clean(matched).split(/\s+/).filter(Boolean));
  if (!a.size || !b.size) return 0;
  const overlap = [...a].filter((token) => b.has(token)).length;
  return Math.round((overlap / Math.max(a.size, b.size)) * 100);
}

function personStatus(ceasedOrResigned?: string) {
  return ceasedOrResigned ? "ceased_or_resigned" : "active";
}

export function normalizeCompaniesHouseBundle(bundle: CompaniesHouseBundle): PublicRegistryEnrichment {
  const profile = bundle.profile;
  const officers = bundle.officers;
  const psc = bundle.psc;
  const matchedName = normalizeWhitespace(profile.company_name);
  const confidence = nameConfidence(bundle.submitted_name, matchedName);
  const officerItems = officers?.items ?? [];
  const pscItems = psc?.items ?? [];
  const result: PublicRegistryEnrichment = {
    source_name: "Companies House",
    source_type: "public_registry",
    fetched_at: new Date().toISOString(),
    lookup_status: "success",
    match_confidence: confidence,
    submitted_name: bundle.submitted_name,
    matched_name: matchedName,
    company_number: profile.company_number,
    company_status: profile.company_status,
    company_type: profile.type,
    date_of_creation: profile.date_of_creation,
    company_age_days: daysSince(profile.date_of_creation),
    jurisdiction: profile.jurisdiction,
    registered_office_address: compactAddress(profile.registered_office_address),
    sic_codes: profile.sic_codes ?? [],
    officers_count: officers?.total_results ?? officerItems.length,
    active_officers_count: officers?.active_count ?? officerItems.filter((item) => !item.resigned_on).length,
    resigned_officers_count: officers?.resigned_count ?? officerItems.filter((item) => item.resigned_on).length,
    officer_summaries: officerItems.slice(0, 6).map((item) => ({
      name: normalizeWhitespace(item.name) ?? "Name unavailable",
      role_or_kind: item.officer_role ?? "officer",
      appointed_month: monthOnly(item.appointed_on),
      status: personStatus(item.resigned_on),
      nationality_or_country: item.nationality ?? item.country_of_residence
    })),
    psc_count: psc?.total_results ?? pscItems.length,
    psc_summary: pscItems.slice(0, 6).map((item) => ({
      name: normalizeWhitespace(item.name) ?? "Name unavailable",
      role_or_kind: item.kind ?? "psc",
      appointed_month: monthOnly(item.notified_on),
      status: personStatus(item.ceased_on),
      nationality_or_country: item.nationality ?? item.country_of_residence
    })),
    psc_available: Boolean(psc),
    filing_history_available: Boolean(bundle.filingHistory && ((bundle.filingHistory.total_count ?? 0) > 0 || (bundle.filingHistory.items?.length ?? 0) > 0)),
    source_reference: profile.company_number ? `${BASE_URL}/company/${profile.company_number}` : BASE_URL,
    warnings: [],
    raw_snapshot_available: false
  };

  const evidence = calculateRegistryEvidenceScore(result);
  return {
    ...result,
    verification_completeness_score: evidence.verification_completeness_score,
    match_confidence: evidence.registry_confidence,
    warnings: evidence.registry_warnings
  };
}

export function normalizeSearchResults(response: SearchResponse, submittedName: string): RegistrySearchResult[] {
  return (response.items ?? []).slice(0, 10).filter((item) => item.company_number && item.title).map((item) => ({
    company_number: item.company_number!,
    title: normalizeWhitespace(item.title) ?? "Name unavailable",
    company_status: item.company_status,
    company_type: item.company_type,
    date_of_creation: item.date_of_creation,
    address_snippet: item.address_snippet,
    match_confidence: nameConfidence(submittedName, item.title),
    source_name: "Companies House"
  }));
}

export async function searchCompaniesHouse(query: string): Promise<CompaniesHouseOk<RegistrySearchResult[]> | CompaniesHouseError> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return { ok: false, error_code: "invalid_input", message: "Enter at least two characters to search.", fallback_available: true };
  }
  const result = await chFetch<SearchResponse>(`/search/companies?q=${encodeURIComponent(trimmed)}`);
  if (!result.ok) return result;
  return { ok: true, data: normalizeSearchResults(result.data, trimmed) };
}

export async function getCompanyProfile(companyNumber: string) {
  return chFetch<CompanyProfile>(`/company/${encodeURIComponent(companyNumber.trim())}`);
}

export async function getCompanyOfficers(companyNumber: string) {
  return chFetch<OfficersResponse>(`/company/${encodeURIComponent(companyNumber.trim())}/officers?items_per_page=50`);
}

export async function getCompanyPsc(companyNumber: string) {
  return chFetch<PscResponse>(`/company/${encodeURIComponent(companyNumber.trim())}/persons-with-significant-control?items_per_page=50`);
}

export async function getCompanyFilingHistory(companyNumber: string) {
  return chFetch<FilingHistoryResponse>(`/company/${encodeURIComponent(companyNumber.trim())}/filing-history?items_per_page=1`);
}

export async function getCompaniesHouseEnrichment(companyNumber: string, submittedName?: string): Promise<CompaniesHouseOk<PublicRegistryEnrichment> | CompaniesHouseError> {
  if (!/^[A-Za-z0-9]{2,12}$/.test(companyNumber.trim())) {
    return { ok: false, error_code: "invalid_input", message: "Company number format is invalid.", fallback_available: true };
  }

  const profile = await getCompanyProfile(companyNumber);
  if (!profile.ok) return profile;

  const [officers, psc, filingHistory] = await Promise.all([
    getCompanyOfficers(companyNumber),
    getCompanyPsc(companyNumber),
    getCompanyFilingHistory(companyNumber)
  ]);

  const normalized = normalizeCompaniesHouseBundle({
    submitted_name: submittedName,
    profile: profile.data,
    officers: officers.ok ? officers.data : undefined,
    psc: psc.ok ? psc.data : undefined,
    filingHistory: filingHistory.ok ? filingHistory.data : undefined
  });

  return { ok: true, data: normalized };
}

export const companiesHouseAdapter: EnrichmentAdapter = {
  sourceName: "Companies House",
  sourceType: "public_registry",
  requiresApiKey: true,
  isConfigured: () => Boolean(apiKey()),
  enrich: async (input: IntegrityCase) => {
    if (!apiKey()) {
      return {
        source: "Companies House",
        status: "skipped",
        summary: "Companies House API key not configured; mock registry enrichment remains active.",
        checked_at: new Date().toISOString()
      };
    }
    return getCompaniesHouseEnrichment(input.company_number, input.organization_name);
  },
  normalize: (raw) => {
    if (raw && typeof raw === "object" && "source_name" in raw) return raw as PublicRegistryEnrichment;
    return mockResult("Companies House", "Companies House enrichment skipped or unavailable; mock fallback remains available.");
  }
};
