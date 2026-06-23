from __future__ import annotations

import json
from datetime import datetime, timezone

from companies_house_client import api_key, fetch_company_bundle
from utils.paths import GENERATED_DATA_DIR, MOCK_DATA_DIR, ensure_data_dirs

SEED = MOCK_DATA_DIR / "mock_seed.json"
MOCK_REGISTRY = MOCK_DATA_DIR / "public_registry_mock.json"
OUT = GENERATED_DATA_DIR / "enriched_cases.json"


def mock_enrichment(name: str, company_number: str | None = None) -> dict:
    return {
        "source_name": "Mock Public Registry",
        "source_type": "public_registry",
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "lookup_status": "mock_fallback",
        "verification_completeness_score": 82,
        "match_confidence": 90,
        "submitted_name": name,
        "matched_name": name,
        "company_number": company_number,
        "company_status": "active",
        "company_type": "fictional_ltd",
        "jurisdiction": "fictional",
        "officers_count": 2,
        "psc_count": 2,
        "psc_available": True,
        "filing_history_available": True,
        "warnings": ["mock registry evidence only", "not a live public company record"],
        "raw_snapshot_available": False,
    }


def main() -> None:
    ensure_data_dirs()
    seed = json.loads(SEED.read_text(encoding="utf-8"))
    _ = json.loads(MOCK_REGISTRY.read_text(encoding="utf-8"))
    cases = []
    public_sources: list[str] = []
    mock_sources: list[str] = []
    key = api_key()
    for item in seed.get("fictionalOrganizations", []):
        if isinstance(item, str):
            name = item
            lookup = {}
        else:
            name = item.get("name")
            lookup = item.get("registry_lookup", {})
        if not name:
            continue
        source = lookup.get("source")
        number = lookup.get("company_number")
        if key and source == "companies_house" and number:
            try:
                enrichment = fetch_company_bundle(number, name)
                public_sources.append("Companies House")
            except RuntimeError:
                enrichment = mock_enrichment(name, number)
                mock_sources.append("Mock Public Registry")
        else:
            enrichment = mock_enrichment(name, number)
            mock_sources.append("Mock Public Registry")
        cases.append({
            "organization_name": name,
            "telemetry_origin": "mock_demo",
            "public_registry_enrichment": enrichment,
            "mock_internal_risk_labels_allowed": True,
        })
    payload = {
        "metadata": {
            "enrichment_mode": "HYBRID_MODE" if public_sources else "MOCK_MODE",
            "public_sources_used": sorted(set(public_sources)),
            "mock_sources_used": sorted(set(mock_sources)),
            "generated_at": datetime.now(timezone.utc).isoformat(),
        },
        "cases": cases,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(json.dumps(payload["metadata"], indent=2))


if __name__ == "__main__":
    main()
