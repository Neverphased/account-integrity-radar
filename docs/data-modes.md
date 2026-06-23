# Data Modes

`MOCK_MODE` uses only fictional local data. It requires no API keys and no internet dependency.

`LIVE_REGISTRY_MODE` enables neutral lookup of real public company registry records. Companies House is the first supported source. No mock abuse or risk telemetry is attached to real companies.

`HYBRID_MODE` uses mock internal risk telemetry while optionally enriching mock cases with configured public registry adapters. The UI and generated files must keep public registry evidence separate from mock internal telemetry.

Environment values:

```powershell
DATA_MODE=MOCK_MODE
NEXT_PUBLIC_DATA_MODE=MOCK_MODE
```

Secret API keys must never use `NEXT_PUBLIC_`.
