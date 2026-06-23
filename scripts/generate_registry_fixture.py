from __future__ import annotations

import json
import re
import sys

from companies_house_client import api_key, fetch_company_bundle, print_setup_and_exit
from utils.paths import REGISTRY_FIXTURES_DIR, ensure_data_dirs


def main() -> None:
    ensure_data_dirs()
    if not api_key():
        print_setup_and_exit()
    if len(sys.argv) < 2 or not re.fullmatch(r"[A-Za-z0-9]{2,12}", sys.argv[1]):
        raise SystemExit("Usage: powershell -ExecutionPolicy Bypass -File scripts/run_python.ps1 -Script scripts/generate_registry_fixture.py 00000006")
    company_number = sys.argv[1]
    data = fetch_company_bundle(company_number)
    out_file = REGISTRY_FIXTURES_DIR / f"{company_number}.json"
    out_file.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(f"Wrote {out_file}")


if __name__ == "__main__":
    main()
