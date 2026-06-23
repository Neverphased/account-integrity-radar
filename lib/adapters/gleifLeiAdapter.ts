import type { EnrichmentAdapter } from "@/lib/adapters/types";
import { mockResult } from "@/lib/adapters/types";

export const gleifLeiAdapter: EnrichmentAdapter = {
  sourceName: "GLEIF LEI",
  sourceType: "lei_registry",
  requiresApiKey: false,
  isConfigured: () => true,
  enrich: async (input) => ({
    legalName: input.organization_name,
    jurisdiction: input.jurisdiction,
    purpose: "LEI lookup by legal entity name or LEI, registration status, jurisdiction",
    status: "not_implemented_yet"
  }),
  normalize: (raw) => mockResult("GLEIF LEI", `Normalized LEI lookup stub: ${JSON.stringify(raw).slice(0, 120)}`)
};
