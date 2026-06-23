from __future__ import annotations

from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = PROJECT_ROOT / "data"
MOCK_DATA_DIR = DATA_DIR / "mock"
GENERATED_DATA_DIR = DATA_DIR / "generated"
REPORTS_DIR = GENERATED_DATA_DIR / "reports"
REGISTRY_FIXTURES_DIR = GENERATED_DATA_DIR / "registry_fixtures"


def ensure_data_dirs() -> None:
    for path in (DATA_DIR, MOCK_DATA_DIR, GENERATED_DATA_DIR, REPORTS_DIR, REGISTRY_FIXTURES_DIR):
        path.mkdir(parents=True, exist_ok=True)
