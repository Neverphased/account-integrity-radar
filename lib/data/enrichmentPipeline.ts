import type { IntegrityCase, PublicEnrichmentResult } from "@/lib/schema/types";
import { adapters } from "@/lib/adapters";

export async function enrichCaseWithPublicSources(inputCase: IntegrityCase): Promise<IntegrityCase> {
  const results: PublicEnrichmentResult[] = [];
  for (const adapter of adapters) {
    if (!adapter.isConfigured()) {
      results.push({
        source: adapter.sourceName,
        status: "skipped",
        summary: "Adapter not configured; localhost mock enrichment remains active.",
        checked_at: new Date().toISOString()
      });
      continue;
    }
    try {
      const raw = await adapter.enrich(inputCase);
      const normalized = adapter.normalize(raw);
      if ("source" in normalized) results.push(normalized);
    } catch {
      results.push({
        source: adapter.sourceName,
        status: "error",
        summary: "Adapter failed gracefully; case workflow can continue with existing evidence.",
        checked_at: new Date().toISOString()
      });
    }
  }
  return { ...inputCase, public_enrichment: [...inputCase.public_enrichment, ...results] };
}
