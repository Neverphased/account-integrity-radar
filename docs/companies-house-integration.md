# Companies House Integration

Companies House is the first live public registry source in Phase 2.

Supported capabilities:

- Search companies by name with `/search/companies?q=...`.
- Fetch company profile by company number.
- Fetch officer counts and minimal officer summaries.
- Fetch persons with significant control counts and minimal summaries.
- Fetch filing-history availability.
- Normalize the result into `PublicRegistryEnrichment`.

The adapter uses basic auth with the API key as username and an empty password. The key is read from `COMPANIES_HOUSE_API_KEY` server-side only.

Error behavior:

- Missing key returns `not_configured`.
- HTTP 404 returns `not_found`.
- HTTP 429 returns `rate_limited`.
- Timeout or network failure returns `upstream_error`.
- Invalid company number returns `invalid_input`.

The UI labels this data as live public registry data, neutral verification evidence, and not a fraud determination.

PowerShell examples:

```powershell
copy .env.example .env.local
notepad .env.local
npm run dev
npm run test:companies-house -- 00000006
npm run test:companies-house -- "Tesco"
```
