import { NextResponse } from "next/server";
import { searchCompaniesHouse } from "@/lib/adapters/companiesHouseAdapter";
import type { RegistryApiError, RegistryApiSuccess, RegistrySearchResult } from "@/lib/schema/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const result = await searchCompaniesHouse(query);
  if (!result.ok) {
    const body: RegistryApiError = {
      ok: false,
      source: "companies_house",
      error_code: result.error_code,
      message: result.message,
      fallback_available: result.fallback_available
    };
    return NextResponse.json(body, { status: result.status === 429 ? 429 : result.status === 404 ? 404 : 200 });
  }
  const fetched_at = new Date().toISOString();
  const body: RegistryApiSuccess<RegistrySearchResult[]> = {
    ok: true,
    source: "companies_house",
    data: result.data,
    fetched_at
  };
  return NextResponse.json(body);
}
