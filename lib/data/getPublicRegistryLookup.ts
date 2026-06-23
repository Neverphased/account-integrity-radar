import { getCompaniesHouseEnrichment, searchCompaniesHouse } from "@/lib/adapters/companiesHouseAdapter";

export async function searchPublicRegistry(query: string) {
  return searchCompaniesHouse(query);
}

export async function getPublicRegistryCompany(companyNumber: string, submittedName?: string) {
  return getCompaniesHouseEnrichment(companyNumber, submittedName);
}
