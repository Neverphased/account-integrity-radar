import type { IntegrityCase } from "@/lib/schema/types";
import type { ReasonCode } from "@/lib/phase3/phase3Types";
import { buildReasonCodes } from "@/lib/risk/reasonCodes";

export function explainRiskScore(c: IntegrityCase): { score: number; bucket: string; reason_codes: ReasonCode[]; mitigations: string[] } {
  const reason_codes = buildReasonCodes(c);
  const score = Math.min(100, reason_codes.reduce((sum, item) => sum + item.score_impact, 0));
  const bucket = score >= 85 ? "Critical" : score >= 70 ? "High" : score >= 40 ? "Medium" : "Low";
  return {
    score,
    bucket,
    reason_codes,
    mitigations: [...new Set(reason_codes.map((item) => item.mitigation))]
  };
}
