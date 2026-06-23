import type { EnrichmentAdapter } from "@/lib/adapters/types";
import { env, mockResult } from "@/lib/adapters/types";

export const openSanctionsAdapter: EnrichmentAdapter = {
  sourceName: "OpenSanctions",
  sourceType: "compliance_screening",
  requiresApiKey: true,
  isConfigured: () => Boolean(env("OPENSANCTIONS_API_KEY")),
  enrich: async (input) => ({
    name: input.organization_name,
    owner: input.account_owner,
    purpose: "Future sanctions and watchlist screening for person or company names",
    disclaimer: "Possible matches require trained compliance review and must not drive automated enforcement.",
    status: "not_configured"
  }),
  normalize: (raw) => mockResult("OpenSanctions", `Normalized screening stub: ${JSON.stringify(raw).slice(0, 120)}`)
};
