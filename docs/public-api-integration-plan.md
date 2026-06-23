# Public API Integration Plan

The frontend reads normalized internal models from `/lib/data`, not source-specific API responses. Public data integrations should be added behind adapters in `/lib/adapters`.

Phase 2 priority is Companies House public company verification. It is implemented server-side through:

- `lib/adapters/companiesHouseAdapter.ts`
- `app/api/registry/companies-house/search/route.ts`
- `app/api/registry/companies-house/company/[companyNumber]/route.ts`

The API key is read only from `COMPANIES_HOUSE_API_KEY` on the server or in local Python scripts. It is never exposed through `NEXT_PUBLIC_`.

Adapters already exist for:

- Companies House: UK company profile, status, incorporation date, officers, PSC, filing history.
- OpenCorporates: multi-jurisdiction company lookup, status, registry source, officers, related entities.
- GLEIF LEI: LEI lookup, legal entity name matching, registration status, jurisdiction.
- OpenSanctions: sanctions and watchlist screening with `possible_match`, `no_match`, or `needs_review`.
- urlscan.io: domain intelligence and suspicious host appearances.
- URLhaus: suspicious URL/domain intelligence for malware or phishing infrastructure context.
- WHOIS Domain: domain age, registrar, WHOIS privacy, creation date.

Each adapter exposes `sourceName`, `sourceType`, `requiresApiKey`, `isConfigured()`, `enrich(input)`, and `normalize(rawResult)`.

The enrichment pipeline skips unconfigured adapters gracefully and returns mock enrichment when APIs are unavailable. Future work should add source-specific matching confidence, retries, cache storage, audit logs, and source-specific rate-limit handling.

Live public registry evidence must stay separate from mock internal telemetry. Do not attach fictional risk labels to real public companies.
