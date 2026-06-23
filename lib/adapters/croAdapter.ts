import type { EnrichmentAdapter } from "@/lib/adapters/types";
import { env, mockResult } from "@/lib/adapters/types";

export const croAdapter: EnrichmentAdapter = {
  sourceName: "Irish CRO",
  sourceType: "public_registry",
  requiresApiKey: true,
  isConfigured: () => Boolean(env("CRO_API_KEY")),
  enrich: async (input) => ({
    query: input.organization_name,
    companyNumber: input.company_number,
    purpose: "Future Ireland company lookup by company name or CRO number",
    status: env("CRO_API_KEY") ? "not_implemented_yet" : "not_configured"
  }),
  normalize: (raw) => mockResult("Irish CRO", `Irish CRO adapter stub: ${JSON.stringify(raw).slice(0, 120)}`)
};
