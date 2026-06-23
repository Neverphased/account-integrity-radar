import type { DataMode } from "@/lib/schema/types";

export function getDataMode(): DataMode {
  const value = process.env.DATA_MODE ?? process.env.NEXT_PUBLIC_DATA_MODE ?? "MOCK_MODE";
  if (value === "LIVE_REGISTRY_MODE" || value === "HYBRID_MODE" || value === "MOCK_MODE") return value;
  return "MOCK_MODE";
}

export function isLiveRegistryEnabled() {
  const mode = getDataMode();
  return mode === "LIVE_REGISTRY_MODE" || mode === "HYBRID_MODE";
}
