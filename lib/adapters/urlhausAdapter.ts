import type { EnrichmentAdapter } from "@/lib/adapters/types";
import { mockResult } from "@/lib/adapters/types";

export const urlhausAdapter: EnrichmentAdapter = {
  sourceName: "URLhaus",
  sourceType: "domain_intelligence",
  requiresApiKey: false,
  isConfigured: () => true,
  enrich: async (input) => ({
    domain: input.website_domain,
    purpose: "Future suspicious URL/domain intelligence with defanged rendering only",
    status: "not_implemented_yet"
  }),
  normalize: (raw) => mockResult("URLhaus", `Normalized suspicious infrastructure stub: ${JSON.stringify(raw).slice(0, 120)}`)
};
