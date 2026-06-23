import type { EnrichmentAdapter } from "@/lib/adapters/types";
import { env, mockResult } from "@/lib/adapters/types";

export const openCorporatesAdapter: EnrichmentAdapter = {
  sourceName: "OpenCorporates",
  sourceType: "public_registry",
  requiresApiKey: true,
  isConfigured: () => Boolean(env("OPENCORPORATES_API_KEY")),
  enrich: async (input) => ({
    query: input.organization_name,
    jurisdiction: input.jurisdiction,
    purpose: "Future multi-jurisdiction lookup, registry source, officers, related entities",
    status: "not_configured"
  }),
  normalize: (raw) => mockResult("OpenCorporates", `Normalized multi-jurisdiction registry stub: ${JSON.stringify(raw).slice(0, 120)}`)
};
