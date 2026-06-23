# Final Engineering Review

## Scope Reviewed

- Next.js App Router build and route surface.
- Mock-mode dashboard reliability with no API keys.
- Companies House server-side integration behavior.
- Python setup, generation, validation, and registry scripts.
- Secret handling, `.gitignore`, generated data, and public-data separation.
- UI responsiveness, table overflow handling, chart containers, and active navigation.
- Vercel deployment readiness.

## Fixes Made

- Python npm scripts now resolve `py`, `python`, or `python3` instead of assuming the Windows launcher exists.
- Added `scripts/python_helpers.ps1`, `scripts/run_python.ps1`, and `scripts/print_python_command.ps1`.
- Extended Python detection to handle the standard per-user Python install path when the current PowerShell session still resolves Microsoft Store aliases.
- Migrated linting from deprecated `next lint` to the ESLint CLI.
- TypeScript typecheck now disables stale incremental state for deterministic local checks.
- Sidebar active state supports nested routes.
- Added app-wide demo mode labels for mock telemetry and neutral public registry evidence.
- Added `.vercel/`, `.env*.local`, and `.python-command` to `.gitignore`.
- Updated generated registry sample guidance to use the resilient npm Companies House command.
- Fixed validation script imports and made suspicious-domain validation match the responsible-use rule.
- Updated Next.js and `eslint-config-next` to the patched 15.5.x line and pinned PostCSS via npm override so `npm audit --audit-level=moderate` reports zero vulnerabilities.

## Performance Improvements

- Main tables use bounded default rows and horizontal overflow protection.
- Charts use `ResponsiveContainer` and bounded weekly slices where appropriate.
- Dynamic investigation route uses generated mock objects and fallback case lookup instead of remote runtime fetches.
- Python is required only for local data generation and validation, not Vercel runtime.
- Public registry lookup is isolated to server API routes and runs only on explicit user search.
- Dependency audit now passes at the moderate threshold.

## Remaining Limitations

- This is a demo app without authentication, durable case storage, or production audit persistence.
- Python 3.12 is installed locally and validation passes. A newly opened PowerShell session should also detect the normal launcher/aliases; the resolver can use the installed executable path before restart.
- Companies House live lookup requires a valid REST API key and compatible IP restrictions.
- Mock telemetry remains fictional and should not be interpreted as production detection logic.

## Final Acceptance Criteria

- `npm run build` passes.
- `npm run lint` uses the ESLint CLI and passes without the Next 15 deprecation warning.
- `npm run validate:data`, `npm run validate:phase3-data`, and `npm run validate:public-enrichment` pass.
- Mock mode works with no API keys.
- Public registry lookup fails gracefully when missing, invalid, rate-limited, or unavailable.
- Secrets are ignored and not exposed to client code.
- Generated safe mock data is present under `data/generated`.
- Real public registry evidence is neutral and separate from mock internal telemetry.
- Suspicious demo domains are defanged.

## Known Risks

- Vercel deployments with IP-restricted Companies House keys may fail because serverless outbound IPs can vary.
- Recharts adds client JavaScript to dashboard routes that render charts.
- The UI is desktop-first; mobile is safe for viewing but optimized for demo review on laptop/tablet.

## Recommended Demo Path

1. Open `/integrity-risk-pulse`.
2. Open `/organization-verification` and explain mock demo telemetry.
3. Open `/organization-verification/public-registry-lookup` and show neutral public registry lookup behavior.
4. Open `/high-risk-case-queue`.
5. Open `/case-investigation/HR-2025-05-4821`.
6. Close with `/quality-calibration`.
