import { weeklySummaries } from "@/lib/data/mockData";
import { getDataMode } from "@/lib/data/dataMode";

export function getWeeklySummary() {
  return {
    mode: getDataMode(),
    summaries: weeklySummaries,
    data_label: "Mock/demo weekly telemetry"
  };
}
