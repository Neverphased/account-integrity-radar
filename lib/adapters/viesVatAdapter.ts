import type { EnrichmentAdapter } from "@/lib/adapters/types";
import { env, mockResult } from "@/lib/adapters/types";

export const viesVatAdapter: EnrichmentAdapter = {
  sourceName: "VIES VAT",
  sourceType: "vat_registry",
  requiresApiKey: false,
  isConfigured: () => env("VIES_ENABLED") === "true",
  enrich: async (input) => ({
    organization: input.organization_name,
    purpose: "Future EU VAT validation by country code and VAT number",
    status: env("VIES_ENABLED") === "true" ? "not_implemented_yet" : "not_configured"
  }),
  normalize: (raw) => mockResult("VIES VAT", `VIES VAT adapter stub: ${JSON.stringify(raw).slice(0, 120)}`)
};
