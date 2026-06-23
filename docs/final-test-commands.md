# Final Test Commands

Run these from PowerShell at the project root.

## Node Setup

```powershell
npm install
```

## Python Setup

```powershell
npm run check:python
npm run python:which
npm run setup:python
```

If Python is missing:

```powershell
winget install Python.Python.3.12
```

Close and reopen PowerShell, then rerun the Python setup commands.

## Data Pipeline

```powershell
npm run generate:data
npm run generate:phase3-data
npm run generate:report
npm run validate:data
npm run validate:phase3-data
npm run validate:public-enrichment
```

## App Checks

```powershell
npm run typecheck
npm run lint
npm run build
```

## Companies House Check

```powershell
npm run test:companies-house -- 00000006
npm run test:companies-house -- "Pilar"
```

If no key is configured, this should fail gracefully with setup guidance.

## Local Demo

```powershell
npm run dev
```

Open:

```text
http://localhost:3000
```
