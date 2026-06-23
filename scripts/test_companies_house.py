from __future__ import annotations

import json
import re
import sys

from companies_house_client import api_key, api_key_status, fetch_company_bundle, print_setup_and_exit, search_companies
from utils.paths import GENERATED_DATA_DIR, ensure_data_dirs

OUT = GENERATED_DATA_DIR / "live_registry_sample.json"


def main() -> None:
    ensure_data_dirs()
    if not api_key():
        print_setup_and_exit()
    if len(sys.argv) < 2:
        raise SystemExit('Usage: npm run test:companies-house -- 00000006 OR npm run test:companies-house -- "Tesco"')
    value = " ".join(sys.argv[1:]).strip()
    try:
        if re.fullmatch(r"[A-Za-z0-9]{2,12}", value):
            result = fetch_company_bundle(value)
            payload = {"ok": True, "key_status": api_key_status(), "mode": "company_number", "data": result}
        else:
            results = search_companies(value)
            payload = {"ok": True, "key_status": api_key_status(), "mode": "search", "query": value, "results": results}
            if results:
                payload["selected_profile"] = fetch_company_bundle(results[0]["company_number"], value)
    except RuntimeError as exc:
        code = str(exc)
        message = "Companies House lookup failed."
        if code == "auth_rejected":
            message = "Companies House rejected the API key. Confirm this is a REST API key and check IP restrictions."
        elif code == "rate_limited":
            message = "Companies House rate limit reached. Try again later."
        elif code == "not_found":
            message = "Companies House company record was not found."
        elif code == "not_configured":
            message = "COMPANIES_HOUSE_API_KEY is not configured. Add it to .env.local."
        payload = {"ok": False, "key_status": api_key_status(), "error_code": code, "message": message}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(json.dumps(payload, indent=2))


if __name__ == "__main__":
    main()
