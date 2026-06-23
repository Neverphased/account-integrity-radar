from __future__ import annotations

import json
from pathlib import Path

from utils.paths import GENERATED_DATA_DIR, MOCK_DATA_DIR, ensure_data_dirs

SEED = MOCK_DATA_DIR / "mock_seed.json"
GEN = GENERATED_DATA_DIR


def load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> None:
    ensure_data_dirs()
    assert SEED.exists(), "data\\mock\\mock_seed.json is missing"
    seed = load(SEED)
    assert "fictionalOrganizations" in seed, "seed must include fictionalOrganizations"

    if GEN.exists() and (GEN / "integrity_cases.json").exists():
        orgs = load(GEN / "organizations.json")
        cases = load(GEN / "integrity_cases.json")
        weekly = load(GEN / "weekly_summary.json")
        signals = load(GEN / "signals.json")
        assert len(orgs) >= 50, "expected at least 50 organizations"
        assert len(cases) >= 100, "expected at least 100 integrity cases"
        assert len(weekly) >= 12, "expected 12 weeks of summary data"
        assert len(signals["api_access_signals"]) >= 30, "expected 30 API signals"
        assert len(signals["login_signals"]) >= 30, "expected 30 login signals"
        assert len(signals["billing_signals"]) >= 20, "expected 20 billing signals"
        assert len(signals["verification_documents"]) >= 20, "expected 20 verification documents"
        assert len(signals["ownership_structures"]) >= 20, "expected 20 ownership structures"
    phase3 = GEN / "phase3_cases.json"
    if phase3.exists():
        phase3_payload = load(phase3)
        for case in phase3_payload.get("cases", []):
            assert case.get("reason_codes"), f"{case.get('case_id', 'unknown')} missing reason codes"
            assert case.get("audit_events"), f"{case.get('case_id', 'unknown')} missing audit events"
            assert case.get("telemetry_origin") == "mock_demo", f"{case.get('case_id', 'unknown')} must label mock telemetry"
    print("Data validation passed.")


if __name__ == "__main__":
    main()
