"use client";

import { useState } from "react";
import { Building2, Search, ShieldCheck } from "lucide-react";
import type { PublicRegistryEnrichment, RegistryApiError, RegistryApiSuccess, RegistrySearchResult } from "@/lib/schema/types";
import { SectionCard } from "@/components/cards/SectionCard";

type ApiResult<T> = RegistryApiSuccess<T> | RegistryApiError;

export function PublicRegistryLookup() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<RegistryApiError | null>(null);
  const [results, setResults] = useState<RegistrySearchResult[]>([]);
  const [selected, setSelected] = useState<PublicRegistryEnrichment | null>(null);

  async function search() {
    const trimmed = query.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setSelected(null);
    try {
      if (/^[A-Za-z0-9]{6,10}$/.test(trimmed)) {
        await fetchCompany(trimmed, undefined);
        setResults([]);
        return;
      }
      const response = await fetch(`/api/registry/companies-house/search?q=${encodeURIComponent(trimmed)}`);
      const body = (await response.json()) as ApiResult<RegistrySearchResult[]>;
      if (!body.ok) {
        setError(body);
        setResults([]);
        return;
      }
      setResults(body.data);
    } catch {
      setError({
        ok: false,
        source: "companies_house",
        error_code: "upstream_error",
        message: "Registry lookup failed locally. Mock dashboards remain available.",
        fallback_available: true
      });
    } finally {
      setLoading(false);
    }
  }

  async function fetchCompany(companyNumber: string, submittedName?: string) {
    setLoading(true);
    setError(null);
    try {
      const suffix = submittedName ? `?submittedName=${encodeURIComponent(submittedName)}` : "";
      const response = await fetch(`/api/registry/companies-house/company/${encodeURIComponent(companyNumber)}${suffix}`);
      const body = (await response.json()) as ApiResult<PublicRegistryEnrichment>;
      if (!body.ok) {
        setError(body);
        setSelected(null);
        return;
      }
      setSelected(body.data);
    } catch {
      setError({
        ok: false,
        source: "companies_house",
        error_code: "upstream_error",
        message: "Company profile lookup failed locally. Mock dashboards remain available.",
        fallback_available: true
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <section className="panel p-4">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="chip border-cyan/40 bg-cyan/10 text-cyan">Live public registry data</span>
          <span className="chip border-cyan/40 bg-cyan/10 text-cyan">Companies House</span>
          <span className="chip border-teal/40 bg-teal/10 text-teal">Neutral verification evidence</span>
          <span className="chip border-amber/40 bg-amber/10 text-amber">Not a fraud determination</span>
        </div>
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void search();
              }}
              className="w-full rounded-md border border-line bg-[#07111f] py-2 pl-9 pr-3 text-sm text-white outline-none ring-cyan/30 focus:ring"
              placeholder="Search UK company name or enter company number"
            />
          </div>
          <button onClick={() => void search()} disabled={loading} className="rounded-md border border-cyan/40 bg-cyan/10 px-4 py-2 text-sm font-semibold text-cyan disabled:opacity-60">
            {loading ? "Searching..." : "Search Registry"}
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Public registry data is displayed separately from mock internal telemetry. Final account decisions require human review.
        </p>
      </section>

      {error && <RegistryError error={error} />}

      {!error && !selected && results.length === 0 && !loading && (
        <section className="panel p-5 text-sm text-slate-400">
          Enter a UK company name or company number to retrieve neutral public registry evidence.
        </section>
      )}

      {results.length > 0 && (
        <SectionCard title="Search Results">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2">Company number</th>
                  <th>Company name</th>
                  <th>Status</th>
                  <th>Type</th>
                  <th>Created</th>
                  <th>Registry confidence</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {results.map((item) => (
                  <tr key={item.company_number} className="text-slate-200">
                    <td className="py-3 font-mono text-xs text-cyan">{item.company_number}</td>
                    <td>{item.title}</td>
                    <td>{item.company_status ?? "unknown"}</td>
                    <td>{item.company_type ?? "unknown"}</td>
                    <td>{item.date_of_creation ?? "unavailable"}</td>
                    <td>{item.match_confidence}%</td>
                    <td className="text-right">
                      <button onClick={() => void fetchCompany(item.company_number, query)} className="rounded-md border border-cyan/40 px-3 py-1 text-xs text-cyan">Fetch profile</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {selected && <RegistryDetail data={selected} />}
    </div>
  );
}

function RegistryError({ error }: { error: RegistryApiError }) {
  const setup = error.error_code === "not_configured";
  return (
    <section className="panel border-amber/40 bg-amber/5 p-4">
      <div className="font-semibold text-amber">{setup ? "Companies House API key not configured" : error.error_code.replaceAll("_", " ")}</div>
      <p className="mt-2 text-sm text-slate-300">{error.message}</p>
      {setup && (
        <p className="mt-2 text-sm text-slate-400">
          Add COMPANIES_HOUSE_API_KEY to .env.local to enable live public registry lookup. Mock data remains available.
        </p>
      )}
    </section>
  );
}

function RegistryDetail({ data }: { data: PublicRegistryEnrichment }) {
  return (
    <div className="grid gap-3 xl:grid-cols-3">
      <section className="panel p-5 xl:col-span-2">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-lg bg-cyan/10"><Building2 className="h-6 w-6 text-cyan" /></div>
          <div>
            <div className="text-xl font-bold text-white">{data.matched_name ?? "Company name unavailable"}</div>
            <div className="mt-1 text-sm text-slate-400">Companies House neutral registry evidence</div>
          </div>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <Field label="Company number" value={data.company_number} />
          <Field label="Status" value={data.company_status} />
          <Field label="Type" value={data.company_type} />
          <Field label="Date of creation" value={data.date_of_creation} />
          <Field label="Jurisdiction" value={data.jurisdiction} />
          <Field label="Registered office region/country" value={data.registered_office_address} />
          <Field label="Officers count" value={data.officers_count?.toString()} />
          <Field label="PSC count" value={data.psc_count?.toString()} />
          <Field label="Filing history available" value={data.filing_history_available ? "Yes" : "No"} />
          <Field label="Fetched timestamp" value={data.fetched_at} />
        </div>
      </section>
      <section className="panel p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-white"><ShieldCheck className="h-4 w-4 text-cyan" /> Verification Completeness</div>
        <div className="mt-5 text-5xl font-bold text-white">{data.verification_completeness_score ?? data.match_confidence}%</div>
        <div className="mt-1 text-sm text-slate-400">Verification completeness score</div>
        <div className="mt-3 text-sm text-slate-300">Registry confidence: <span className="text-white">{data.match_confidence}%</span></div>
        <div className="mt-5">
          <div className="mb-2 text-sm font-semibold text-white">Warnings</div>
          {data.warnings.length ? data.warnings.map((warning) => <div key={warning} className="mb-2 rounded-md border border-amber/40 bg-amber/10 p-2 text-sm text-amber">{warning}</div>) : <div className="text-sm text-teal">No registry completeness warnings returned.</div>}
        </div>
        <p className="mt-5 text-xs leading-5 text-slate-400">This is public registry evidence only. It is not an abuse, sanctions, or fraud determination.</p>
      </section>
    </div>
  );
}

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-md border border-line bg-panel2/60 p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-sm text-slate-100">{value || "Unavailable"}</div>
    </div>
  );
}
