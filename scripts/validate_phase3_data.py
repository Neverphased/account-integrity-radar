from __future__ import annotations

import json
import re
from pathlib import Path

from utils.defang import has_clickable_suspicious_url
from utils.paths import GENERATED_DATA_DIR, ensure_data_dirs

PHASE3 = GENERATED_DATA_DIR / "phase3_cases.json"
QUALITY = GENERATED_DATA_DIR / "quality_calibration.json"
SECRET_RE = re.compile(r"(COMPANIES_HOUSE_API_KEY|Basic\s+[A-Za-z0-9+/=]{12,}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})", re.I)
SUSPICIOUS_DOMAIN_RE = re.compile(r"\b(?:login|auth|verify|token|secure|support|update|gpt|openai)[A-Za-z0-9-]*\.[A-Za-z]{2,}\b", re.I)


def load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> None:
    ensure_data_dirs()
    failures: list[str] = []
    for path in (PHASE3, QUALITY):
        if not path.exists():
            failures.append(f"{path.name} is missing")
        elif SECRET_RE.search(path.read_text(encoding="utf-8")):
            failures.append(f"{path.name} appears to contain a secret")
    if PHASE3.exists():
        payload = load(PHASE3)
        for case in payload.get("cases", []):
            cid = case.get("case_id", "unknown")
            if case.get("telemetry_origin") != "mock_demo":
                failures.append(f"{cid}: mock telemetry must be labelled mock_demo")
            if not case.get("reason_codes"):
                failures.append(f"{cid}: missing reason codes")
            if not case.get("audit_events"):
                failures.append(f"{cid}: missing audit events")
            if not case.get("recommended_action"):
                failures.append(f"{cid}: missing recommended action")
            if case.get("recommended_action") in {"restrict_access", "suspend_account", "escalate_to_legal_or_compliance"} and not case.get("escalation_partner"):
                failures.append(f"{cid}: high-risk/escalated case missing escalation partner")
            if case.get("appeal_review", {}).get("appeal_status") != "not_received" and not case.get("appeal_review", {}).get("audit_event_present"):
                failures.append(f"{cid}: appeal case missing audit event")
            text = json.dumps(case)
            if has_clickable_suspicious_url(text):
                failures.append(f"{cid}: live URL found in generated case data")
            for domainish in SUSPICIOUS_DOMAIN_RE.findall(text):
                if "[.]" not in domainish:
                    failures.append(f"{cid}: suspicious domain should be defanged: {domainish}")
    if QUALITY.exists():
        quality = load(QUALITY)
        for record in quality.get("records", []):
            if record.get("agreement") not in {"agree", "disagree", "needs_guidance_update"}:
                failures.append(f"{record.get('case_id', 'unknown')}: QA record missing agreement status")
    if failures:
        print(json.dumps({"ok": False, "failures": failures}, indent=2))
        raise SystemExit(1)
    print(json.dumps({"ok": True, "message": "Phase 3 validation passed."}, indent=2))


if __name__ == "__main__":
    main()
