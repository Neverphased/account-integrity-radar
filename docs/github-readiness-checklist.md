# GitHub Readiness Checklist

## Before Upload

- Run `npm run build`.
- Run `npm run typecheck`.
- Run `npm run lint`.
- Run Python generation and validation after Python 3.11+ is installed.
- Confirm `.env.local` is not staged.
- Confirm no API keys appear outside local ignored env files.
- Confirm generated safe mock JSON is present.
- Confirm public registry data is labelled as neutral verification evidence.
- Confirm mock telemetry is labelled as mock/demo.

## Recommended Commands

```powershell
npm install
npm run check:python
npm run setup:python
npm run generate:data
npm run generate:phase3-data
npm run generate:report
npm run validate:data
npm run validate:phase3-data
npm run validate:public-enrichment
npm run typecheck
npm run lint
npm run build
```

## Commit Safe Files

- Source code.
- Documentation.
- `.env.example`.
- Safe mock seed and generated data.
- PowerShell and Python scripts.

## Do Not Commit

- Real API keys.
- `.env` or `.env.local`.
- `.venv/`.
- `.python-command`.
- `.next/`.
- `.vercel/`.
- `node_modules/`.
- Logs.

## Final Smoke Test

Run locally:

```powershell
npm run dev
```

Visit:

- `/`
- `/integrity-risk-pulse`
- `/organization-verification`
- `/account-access-api-abuse`
- `/high-risk-case-queue`
- `/case-investigation/HR-2025-05-4821`
- `/controls-playbooks`
- `/quality-calibration`
- `/methodology`
- `/weekly-report`
