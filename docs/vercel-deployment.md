# Vercel Deployment

## Mock Mode Deployment

The app can deploy to Vercel without API keys.

Set these environment variables:

```text
DATA_MODE=MOCK_MODE
NEXT_PUBLIC_DATA_MODE=MOCK_MODE
```

Build command:

```text
npm run build
```

Python is not required at Vercel runtime. Generated safe mock data under `data/generated` should be committed if the demo needs those artifacts available without running scripts in production.

## Optional Companies House Lookup

To enable live public registry lookup, add a server-side Vercel environment variable:

```text
COMPANIES_HOUSE_API_KEY=your_rest_api_key_here
```

Do not add secret keys with a `NEXT_PUBLIC_` prefix. If the key is missing, rejected, rate-limited, or unavailable, the public registry lookup UI shows a helpful error and the rest of the app continues in mock mode.

## Files To Commit

- `app/`
- `components/`
- `lib/`
- `scripts/`
- `data/mock/`
- safe generated JSON in `data/generated/`
- `docs/`
- `.env.example`
- package and config files

## Files Never To Commit

- `.env`
- `.env.local`
- `.env*.local`
- `.venv/`
- `.python-command`
- `.vercel/`
- `node_modules/`
- `.next/`
- `*.log`
- registry fixture JSON containing unnecessary raw public data

## Deployment Steps

1. Push the repository to GitHub.
2. Import the repository in Vercel.
3. Keep the framework preset as Next.js.
4. Add mock-mode env vars.
5. Deploy.
6. Smoke test `/`, `/integrity-risk-pulse`, `/organization-verification`, `/high-risk-case-queue`, `/case-investigation/HR-2025-05-4821`, and `/organization-verification/public-registry-lookup`.
