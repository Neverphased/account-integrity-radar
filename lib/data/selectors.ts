import { apiSignals, billingSignals, integrityCases, loginSignals, organizations, weeklySummaries } from "@/lib/data/mockData";

export function getDashboardData() {
  const latest = weeklySummaries.at(-1)!;
  const highRiskCases = integrityCases.filter((c) => c.risk_bucket === "High" || c.risk_bucket === "Critical");
  const driverCounts = new Map<string, { label: string; count: number; category: string }>();
  integrityCases.forEach((c) => c.risk_drivers.forEach((d) => {
    const key = d.label;
    const prev = driverCounts.get(key) ?? { label: key, count: 0, category: d.category };
    driverCounts.set(key, { ...prev, count: prev.count + 1 });
  }));
  return {
    latest,
    organizations,
    cases: integrityCases,
    highRiskCases,
    apiSignals,
    loginSignals,
    billingSignals,
    weeklySummaries,
    topDrivers: [...driverCounts.values()].sort((a, b) => b.count - a.count).slice(0, 8)
  };
}

export function getCaseByOrganization(name = "Northstar AI Solutions Ltd") {
  return integrityCases.find((c) => c.organization_name === name) ?? integrityCases[0];
}
