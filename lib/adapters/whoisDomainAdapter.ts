import type { EnrichmentAdapter } from "@/lib/adapters/types";
import { env, mockResult } from "@/lib/adapters/types";

export const whoisDomainAdapter: EnrichmentAdapter = {
  sourceName: "WHOIS Domain",
  sourceType: "domain_intelligence",
  requiresApiKey: true,
  isConfigured: () => Boolean(env("WHOIS_API_KEY")),
  enrich: async (input) => ({
    domain: input.website_domain,
    purpose: "Future domain age, registrar, WHOIS privacy flag, creation date",
    status: "not_configured"
  }),
  normalize: (raw) => mockResult("WHOIS Domain", `Normalized WHOIS stub: ${JSON.stringify(raw).slice(0, 120)}`)
};
