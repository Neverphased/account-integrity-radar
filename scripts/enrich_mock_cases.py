from __future__ import annotations

import json
from datetime import datetime, timezone

from utils.paths import GENERATED_DATA_DIR, ensure_data_dirs

CASES = GENERATED_DATA_DIR / "integrity_cases.json"


def main() -> None:
    ensure_data_dirs()
    if not CASES.exists():
        raise SystemExit("Run npm run generate:data first.")
    data = json.loads(CASES.read_text(encoding="utf-8"))
    for case in data:
        case["public_enrichment"] = [
            {"source": "Mock Registry", "status": "mock", "summary": "Fictional registry profile reviewed.", "checked_at": datetime.now(timezone.utc).isoformat()},
            {"source": "Mock Screening", "status": "mock", "summary": "No live screening performed in localhost mode.", "checked_at": datetime.now(timezone.utc).isoformat()},
        ]
    CASES.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print("Enriched mock cases with localhost-safe public_enrichment records.")


if __name__ == "__main__":
    main()
