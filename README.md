# Account Integrity Radar

Account Integrity Radar is a localhost-first interview demo app for defensive Account & Platform Integrity workflows. It shows how a risk analyst can ingest account and organization signals, enrich them with public legitimacy indicators, apply transparent risk scoring, and convert the output into a high-risk case queue with recommended actions.

The app uses fictional mock data only. It does not include real personal data, live suspicious links, a database, API keys, or external services.

## Why This Matters

The workflow maps directly to Account & Platform Integrity work: customer identity verification, organization legitimacy review, ownership risk, suspicious account activity, API access abuse, billing risk, impersonation risk, sanctions/compliance screening, coordinated account abuse, and account-level decisions.

## Screenshots / Mocks

The product follows the supplied mockups: premium dark-mode SaaS interface, deep navy background, teal highlights, orange/red risk accents, rounded cards, left navigation, executive dashboards, analyst tables, and operational review panels.

## Architecture

- `app`: Next.js App Router routes.
- `components`: layout, cards, charts, tables, and case-review UI.
- `lib/schema`: normalized TypeScript types.
- `lib/risk`: transparent risk scoring.
- `lib/data`: mock data selectors and enrichment pipeline.
- `lib/adapters`: future public API adapter stubs.
- `data/mock`: localhost seed data.
- `data/generated`: Python-generated local artifacts.
- `scripts`: mock data, enrichment, report, and validation scripts.
- `docs`: interview and methodology documentation.

## Data Flow

Mock data is generated or expanded locally, normalized into internal app schema, scored in `lib/risk/riskScoring.ts`, and rendered by the dashboards. Public enrichment adapters can be configured later without changing the frontend data contract.

## Local Setup on Windows

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Windows Python Setup

Python is required for mock data generation, Companies House testing, registry enrichment, weekly report generation, and validation.

The project detects Python in this priority order:

1. `py` on Windows.
2. `python` if the launcher is unavailable.
3. `python3` in non-Windows, Codex, or Linux-style environments.

The detected command is stored locally in `.python-command` and reused by the npm scripts. The project venv is used automatically after setup.

Step 1: check Python. On Windows, `py` is preferred, but `python` is acceptable if `py` is unavailable:

```powershell
py --version
where py
python --version
where python
```

Step 2: if Python is missing, install Python 3.12:

```powershell
winget install Python.Python.3.12
```

Close and reopen PowerShell, then run:

```powershell
py --version
python --version
```

Step 3: run the project preflight and setup:

```powershell
npm run check:python
npm run python:which
npm run setup:python
```

Step 4: generate and validate data:

```powershell
npm run generate:data
npm run generate:report
npm run validate:data
```

Step 5: run the local app:

```powershell
npm run dev
```

Manual Python setup with the Windows launcher:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
py -m pip install --upgrade pip
py -m pip install -r requirements.txt
```

After manual setup, prefer the npm wrappers because they use the detected Python command automatically:

```powershell
npm run generate:data
npm run enrich:registry
npm run generate:report
npm run validate:data
```

If `py` is unavailable but `python` works, use the same commands with `python`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python scripts\generate_mock_data.py
```

In Linux-style environments, `python3` may be the available command:

```powershell
python3 --version
python3 -m venv .venv
```

## Useful Commands

```powershell
npm run build
npm run lint
npm run typecheck
npm run check:python
npm run python:which
npm run setup:python
npm run generate:data
npm run generate:report
npm run validate:data
npm run generate:phase3-data
npm run validate:phase3-data
```

## Python Troubleshooting on Windows

If `py` is not recognized:

```powershell
winget install Python.Python.3.12
```

Close and reopen PowerShell, then run:

```powershell
py --version
where py
python --version
where python
```

If `python` opens the Microsoft Store or Python is not detected:

- Open Windows Settings.
- Go to Apps.
- Go to Advanced app settings.
- Go to App execution aliases.
- Turn off aliases for `python.exe` and `python3.exe`.
- Restart PowerShell.
- Run:

```powershell
py --version
python --version
```

If PowerShell blocks script execution:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

If virtual environment activation is blocked, run setup through npm:

```powershell
npm run setup:python
```

If `requirements.txt` is missing, restore it at the project root. It currently uses only the Python standard library, but the file is kept so future lightweight requirements can be installed consistently.

If Python is installed but VS Code or Codex cannot see it:

- Close and reopen the terminal.
- Restart VS Code/Codex.
- Run `npm run python:which`.
- If needed, run `where py`, `where python`, and `where python3`.
- Confirm one of `py --version`, `python --version`, or `python3 --version` reports Python 3.11+.

If the app runs but generated data is missing:

```powershell
npm run generate:data
npm run generate:phase3-data
npm run generate:report
npm run validate:data
npm run validate:phase3-data
```

## Public API Integration Plan

Adapters are stubbed for Companies House, OpenCorporates, GLEIF LEI, OpenSanctions, urlscan.io, URLhaus, and WHOIS domain intelligence. Each exposes `sourceName`, `requiresApiKey`, `isConfigured()`, `enrich(input)`, and `normalize(rawResult)`.

Environment variables are optional:

```powershell
COMPANIES_HOUSE_API_KEY=
OPENCORPORATES_API_KEY=
OPENSANCTIONS_API_KEY=
URLSCAN_API_KEY=
WHOIS_API_KEY=
```

If no API keys are configured, the enrichment pipeline skips those adapters gracefully and the app continues using mock enrichment.

## Limitations

This is a demo using fictional mock data. Risk scores are prioritization aids, not automated enforcement decisions. Any real integration would need audit logging, rate-limit handling, source confidence, false-positive review, privacy controls, and human approval for material account actions.

## Interview Demo Talk Track

"I built this as a defensive account-integrity workflow to show how I would approach fraud/risk work: ingest account and organization signals, enrich them with public legitimacy indicators, apply transparent risk scoring, and convert them into a high-risk case queue with recommended actions and escalation paths."

Use the overview to show executive risk movement, the organization verification page to show analyst evidence review, the access/API page to show platform-abuse signals, and the queue to show operational prioritization.

## Future Improvements

- Persist analyst actions and audit history.
- Add authenticated public enrichment adapters.
- Add case comments and assignment workflow.
- Add CSV/PDF export for weekly reports.
- Add reviewed-outcome feedback to tune score thresholds.

## Phase 2: Public Registry Verification

Phase 2 adds live public company registry verification while keeping the mock dashboards fully functional. The first real source is Companies House. Live registry evidence is neutral verification evidence and is kept separate from mock internal abuse or risk telemetry.

### Data Modes

- `MOCK_MODE`: uses only local fictional data. No API keys, no internet dependency, all dashboards work.
- `LIVE_REGISTRY_MODE`: enables neutral live public registry lookup for real companies. No mock abuse or risk labels are attached to real companies.
- `HYBRID_MODE`: uses mock internal telemetry and optionally enriches mock cases with configured public registry sources. Public evidence and mock telemetry remain separate.

### Enable Companies House Lookup

Get a Companies House API key from the official Companies House developer portal, then create a local env file:

```powershell
copy .env.example .env.local
notepad .env.local
```

Set:

```powershell
DATA_MODE=LIVE_REGISTRY_MODE
NEXT_PUBLIC_DATA_MODE=LIVE_REGISTRY_MODE
COMPANIES_HOUSE_API_KEY=your_key_here
```

Secret keys are server-side only. Do not use `NEXT_PUBLIC_` for API keys.

### Run Locally

Mock mode:

```powershell
npm install
npm run dev
```

Live registry mode:

```powershell
copy .env.example .env.local
notepad .env.local
npm run dev
```

Open:

```text
http://localhost:3000/organization-verification/public-registry-lookup
```

### Test Companies House From PowerShell

```powershell
npm run test:companies-house -- 00000006
npm run test:companies-house -- "Tesco"
```

The script writes normalized output to:

```text
data\generated\live_registry_sample.json
```

### Enrich and Validate

```powershell
npm run enrich:registry
npm run validate:public-enrichment
```

NPM wrappers:

```powershell
npm run enrich:registry
npm run validate:public-enrichment
```

### What Is Live Public Data

Companies House lookup can return company profile, status, type, date of creation, jurisdiction, registered office region/country, SIC codes, officer counts, PSC counts, and filing-history availability. The app stores only normalized public registry evidence and minimal officer/PSC summaries.

### What Remains Mock

Internal account risk telemetry, API abuse indicators, billing risk, login anomalies, analyst rationale, and high-risk case queues remain fictional mock/demo data unless a future internal data source is explicitly connected.

### Responsible Use

Public registry evidence helps verify legitimacy and completeness. It does not prove fraud, abuse, sanctions status, or customer intent. Material account actions require human review and proper escalation.

## Phase 3: Investigation and Decisioning Workbench

Phase 3 upgrades the app from dashboards into an analyst-facing investigation workspace focused on explainability, auditability, escalation, appeals, and decision quality.

New routes:

- `/case-investigation/[caseId]`
- `/case-investigation`
- `/quality-calibration`

Key additions:

- Explainable risk score with reason codes.
- Linked entity graph for mock/demo telemetry.
- Decision audit trail.
- Human-in-the-loop escalation workflow.
- Decision matrix and enforcement recommendation engine.
- Playbook recommendations.
- Customer impact and revenue risk panel.
- Appeals and re-review flow.
- Quality calibration dashboard.
- Controls impact simulator.

Generate and validate Phase 3 mock data:

```powershell
npm run generate:phase3-data
npm run validate:phase3-data
```

Run locally:

```powershell
npm install
npm run dev
```

Build:

```powershell
npm run build
```

### Vercel Deployment Notes

The app can deploy to Vercel without API keys by using mock mode.

Recommended deployment environment variables:

```text
DATA_MODE=MOCK_MODE
NEXT_PUBLIC_DATA_MODE=MOCK_MODE
```

To enable Companies House lookup in a deployed demo, add this server-side environment variable in Vercel Project Settings -> Environment Variables:

```text
COMPANIES_HOUSE_API_KEY=your_rest_api_key_here
```

Do not prefix secret keys with `NEXT_PUBLIC_`. Only `NEXT_PUBLIC_DATA_MODE` is safe for the browser. If the Companies House key is missing, invalid, or IP-restricted, the public lookup page shows a helpful error and the rest of the app continues to work with mock data.

Demo the investigation workspace:

```text
http://localhost:3000/case-investigation/HR-2025-05-4821
```

Interview framing:

Phase 3 shows decision quality, not just signal detection. The workspace explains the score, shows evidence relationships, recommends a playbook, records audit events, accounts for customer impact, supports appeals, and measures QA/calibration outcomes over time.
