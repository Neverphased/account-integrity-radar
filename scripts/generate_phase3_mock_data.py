from __future__ import annotations

import json
from datetime import datetime, timezone

from utils.paths import GENERATED_DATA_DIR, ensure_data_dirs

OUT = GENERATED_DATA_DIR


def case_payload(index: int) -> dict:
    case_id = f"HR-2025-06-{4821 + index:04}"
    return {
        "case_id": case_id,
        "organization_name": ["Northstar AI Solutions Ltd", "Nimbus Retail Group", "Vertex Digital Holdings"][index % 3],
        "telemetry_origin": "mock_demo",
        "public_registry_evidence_label": "neutral mock registry evidence",
        "reason_codes": [
            {"code": "REG_RECENT_INC", "score_impact": 20, "is_mock_signal": True},
            {"code": "API_SPIKE_POST_ONBOARDING", "score_impact": 15, "is_mock_signal": True},
            {"code": "LINKED_CLUSTER", "score_impact": 10, "is_mock_signal": True},
        ],
        "audit_events": [
            {"event_id": f"{case_id}-audit-1", "event_type": "case_created", "reason_codes": ["REG_RECENT_INC"]},
            {"event_id": f"{case_id}-audit-2", "event_type": "decision_recommended", "reason_codes": ["API_SPIKE_POST_ONBOARDING"]},
        ],
        "linked_entities": [
            {"id": "org", "label": "fictional organization", "is_mock": True},
            {"id": "ip", "label": "203.0.113[.]0/24", "is_mock": True},
        ],
        "linked_entity_edges": [{"source": "org", "target": "ip", "type": "shares_ip_range"}],
        "recommended_action": "restrict_access" if index == 0 else "request_more_verification",
        "escalation_partner": "Compliance" if index == 0 else "Support",
        "appeal_review": {"appeal_status": "received" if index == 0 else "not_received", "audit_event_present": True},
        "qa_record": {"agreement": "agree" if index % 4 else "needs_guidance_update"},
    }


def main() -> None:
    ensure_data_dirs()
    cases = [case_payload(i) for i in range(25)]
    phase3 = {
        "metadata": {"generated_at": datetime.now(timezone.utc).isoformat(), "mode": "mock_demo"},
        "cases": cases,
    }
    quality = {
        "metadata": {"generated_at": datetime.now(timezone.utc).isoformat(), "mode": "mock_demo"},
        "records": [
            {
                "case_id": item["case_id"],
                "original_decision": item["recommended_action"],
                "QA_decision": item["recommended_action"],
                "agreement": item["qa_record"]["agreement"],
                "reviewer": "QA Analyst",
            }
            for item in cases
        ],
    }
    (OUT / "phase3_cases.json").write_text(json.dumps(phase3, indent=2), encoding="utf-8")
    (OUT / "quality_calibration.json").write_text(json.dumps(quality, indent=2), encoding="utf-8")
    print("Generated Phase 3 mock data in data\\generated")


if __name__ == "__main__":
    main()
