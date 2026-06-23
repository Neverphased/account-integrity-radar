import type { IntegrityCase, PublicEnrichmentResult, PublicRegistryEnrichment } from "@/lib/schema/types";

export type EnrichmentAdapter = {
  sourceName: string;
  sourceType: PublicRegistryEnrichment["source_type"];
  requiresApiKey: boolean;
  isConfigured: () => boolean;
  enrich: (input: IntegrityCase) => Promise<unknown>;
  normalize: (rawResult: unknown) => PublicEnrichmentResult | PublicRegistryEnrichment;
};

export function env(name: string) {
  return process.env[name];
}

export function mockResult(source: string, summary: string): PublicEnrichmentResult {
  return { source, status: "mock", summary, checked_at: new Date().toISOString() };
}

export function notConfiguredRegistryResult(sourceName: string, sourceType: PublicRegistryEnrichment["source_type"]): PublicRegistryEnrichment {
  return {
    source_name: sourceName,
    source_type: sourceType,
    fetched_at: new Date().toISOString(),
    lookup_status: "not_configured",
    match_confidence: 0,
    psc_available: false,
    filing_history_available: false,
    warnings: [`${sourceName} is not configured.`],
    raw_snapshot_available: false
  };
}
