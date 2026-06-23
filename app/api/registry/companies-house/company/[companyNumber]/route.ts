import { NextResponse } from "next/server";
import { getCompaniesHouseEnrichment } from "@/lib/adapters/companiesHouseAdapter";
import type { PublicRegistryEnrichment, RegistryApiError, RegistryApiSuccess } from "@/lib/schema/types";

export async function GET(request: Request, { params }: { params: Promise<{ companyNumber: string }> }) {
  const { companyNumber } = await params;
  const { searchParams } = new URL(request.url);
  const submittedName = searchParams.get("submittedName") ?? undefined;
  const result = await getCompaniesHouseEnrichment(companyNumber, submittedName);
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
  const body: RegistryApiSuccess<PublicRegistryEnrichment> = {
    ok: true,
    source: "companies_house",
    data: result.data,
    fetched_at: result.data.fetched_at
  };
  return NextResponse.json(body);
}
