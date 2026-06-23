import { integrityCases } from "@/lib/data/mockData";
import { getDataMode } from "@/lib/data/dataMode";

export function getCases() {
  return {
    mode: getDataMode(),
    cases: integrityCases,
    telemetry_label: "Mock/demo internal telemetry"
  };
}
