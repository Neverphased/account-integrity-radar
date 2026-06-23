from __future__ import annotations

import json
import re
from pathlib import Path

from utils.defang import has_clickable_suspicious_url
from utils.paths import GENERATED_DATA_DIR, ensure_data_dirs

OUT = GENERATED_DATA_DIR / "enriched_cases.json"
SECRET_PATTERNS = [
    re.compile(r"COMPANIES_HOUSE_API_KEY", re.I),
    re.compile(r"Basic\s+[A-Za-z0-9+/=]{12,}"),
]
RISK_WORDS = re.compile(r"\b(fraud|fraudulent|suspicious|sanctioned|abusive|unsafe|high-risk)\b", re.I)
LIVE_SOURCE_NAMES = {"Companies House", "Irish CRO", "GLEIF LEI", "VIES VAT"}
SUSPICIOUS_DOMAIN_RE = re.compile(r"\b(?:login|auth|verify|token|secure|support|update|gpt|openai)[A-Za-z0-9-]*\.[A-Za-z]{2,}\b", re.I)


def scan_for_secrets(path: Path) -> list[str]:
    text = path.read_text(encoding="utf-8")
    return [pattern.pattern for pattern in SECRET_PATTERNS if pattern.search(text)]


def main() -> None:
    ensure_data_dirs()
    failures: list[str] = []
    if not OUT.exists():
        failures.append("data\\generated\\enriched_cases.json is missing")
    else:
        payload = json.loads(OUT.read_text(encoding="utf-8"))
        if "metadata" not in payload or "cases" not in payload:
            failures.append("enriched_cases.json must include metadata and cases")
        for idx, case in enumerate(payload.get("cases", [])):
            enrichment = case.get("public_registry_enrichment", {})
            for field in ("source_name", "source_type", "lookup_status", "fetched_at", "warnings"):
                if field not in enrichment:
                    failures.append(f"case {idx} missing {field}")
            text = json.dumps(case)
            source = enrichment.get("source_name")
            if source in LIVE_SOURCE_NAMES and case.get("telemetry_origin") != "mock_demo" and RISK_WORDS.search(text):
                failures.append(f"case {idx} appears to attach risk labels to live public company evidence")
            if has_clickable_suspicious_url(text):
                failures.append(f"case {idx} includes a clickable URL")
            for match in SUSPICIOUS_DOMAIN_RE.findall(text):
                if "[.]" not in match:
                    failures.append(f"possible undefanged suspicious domain or URL: {match}")
        failures.extend([f"secret-like value found: {pattern}" for pattern in scan_for_secrets(OUT)])
    if failures:
        print(json.dumps({"ok": False, "failures": failures}, indent=2))
        raise SystemExit(1)
    print(json.dumps({"ok": True, "message": "Public enrichment validation passed."}, indent=2))


if __name__ == "__main__":
    main()
