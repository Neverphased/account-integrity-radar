import type { EnrichmentAdapter } from "@/lib/adapters/types";
import { env, mockResult } from "@/lib/adapters/types";

export const urlscanAdapter: EnrichmentAdapter = {
  sourceName: "urlscan.io",
  sourceType: "domain_intelligence",
  requiresApiKey: true,
  isConfigured: () => Boolean(env("URLSCAN_API_KEY")),
  enrich: async (input) => ({
    domain: input.website_domain,
    purpose: "Future domain intelligence, suspicious domain appearances, host search",
    status: "not_configured"
  }),
  normalize: (raw) => mockResult("urlscan.io", `Normalized domain intelligence stub: ${JSON.stringify(raw).slice(0, 120)}`)
};
