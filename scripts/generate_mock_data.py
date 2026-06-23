from __future__ import annotations

import json
from datetime import datetime, timedelta, timezone

from utils.defang import defang_domain
from utils.paths import GENERATED_DATA_DIR, ensure_data_dirs

OUT = GENERATED_DATA_DIR

NAMES = [
    "Northstar AI Solutions Ltd", "Nimbus Retail Group", "Vertex Digital Holdings", "Pinnacle Pay Solutions",
    "Bluebridge Media LLC", "Lumenix Labs", "Oceanic Imports GmbH", "Pioneer FinTech Ltd",
    "Global Supply Partners", "Axiom Marketplaces", "Cedarline Analytics", "Harbor Metrics",
    "Summit Robotics", "Brightpath Commerce", "Quartz Ledger", "Silvergate Studio", "Mosaic Data Works",
    "Evergreen Supply Co.", "Atlas Identity Systems", "Beacon Cloud Tools", "Ridgeway Health Tech",
    "Kestrel Finance", "Meridian App Labs", "Orchid Marketplace", "Prism Fulfillment", "Westport Digital",
    "Helio Retail Network", "NovaForge Systems", "Kepler API Services", "Trailhead Logistics",
    "UrbanNest Media", "Cobalt Pay Group", "Arbor Intelligence", "Monarch Data Exchange",
    "Sable Security Labs", "Riverstone Imports", "Fjordline Software", "Solace Market Group",
    "Vantage Device Cloud", "Copperfield Commerce", "Neon Harbor AI", "Peakline Research",
    "Oakbridge Platforms", "Terrace FinOps", "Marblehead Ventures", "Iris Support Systems",
    "Emberline Media", "OrbitPay Labs", "Crownwell Trading", "SignalBridge AI"
]


def iso(days_ago: int) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days_ago)).isoformat()


def slug(name: str) -> str:
    return "".join(ch for ch in name.lower() if ch.isalnum())[:18]


def risk(case_index: int) -> tuple[int, str]:
    score = min(100, 35 + (case_index * 7) % 68)
    if case_index == 0:
        score = 82
    bucket = "Critical" if score >= 85 else "High" if score >= 70 else "Medium" if score >= 40 else "Low"
    return score, bucket


def main() -> None:
    ensure_data_dirs()
    orgs = []
    for i, name in enumerate(NAMES):
        domain = f"{slug(name)}.{['com', 'co.uk', 'io', 'net'][i % 4]}"
        orgs.append({
            "id": f"org-{i + 1:03}",
            "name": name,
            "jurisdiction": ["United Kingdom", "United States", "Germany", "Ireland", "Singapore"][i % 5],
            "company_number": str(14200000 + i * 137),
            "company_status": ["active", "active", "unverified", "inactive"][i % 4],
            "created_at": iso(90 + i * 11),
            "website_domain": domain,
            "admin_email_domain": defang_domain("tempmail.net") if i % 6 == 0 else domain,
            "registry_source": "Companies House" if i % 2 == 0 else "OpenCorporates",
        })

    cases = []
    for i in range(100):
        org = orgs[i % len(orgs)]
        score, bucket = risk(i)
        cases.append({
            "case_id": f"HR-2025-06-{4821 + i:04}",
            "organization_name": org["name"],
            "account_owner": ["Daniel O'Connor", "Sarah Mitchell", "Priya Shah", "Owen Reed"][i % 4],
            "requested_access_type": ["Full Platform + API", "API Access Write", "Platform Access Admin", "API Access Read"][i % 4],
            "risk_score": score,
            "risk_bucket": bucket,
            "recommended_action": "escalate_to_legal_or_compliance" if i == 0 else "request_more_verification",
            "case_status": ["new", "in_review", "escalated", "monitoring"][i % 4],
            "owner": ["Alex Thompson", "Sarah Lee", "James Wong", "Marta Chen"][i % 4],
            "created_at": iso(i + 1),
            "updated_at": iso(i % 8),
            "defanged_example_domain": defang_domain("api-openai-verify.org"),
        })

    weekly = [{
        "week_start": iso((11 - i) * 7),
        "accounts_reviewed": 920000 + i * 29800,
        "organizations_reviewed": 12700 + i * 548,
        "high_risk_organizations": 260 + i * 14,
        "escalated_cases": 120 + i * 10,
    } for i in range(12)]

    signals = {
        "api_access_signals": [{"id": f"api-{i+1}", "signal": "Token Sharing", "organization_name": orgs[i % 50]["name"]} for i in range(30)],
        "login_signals": [{"id": f"login-{i+1}", "signal": "Impossible Travel", "organization_name": orgs[i % 50]["name"]} for i in range(30)],
        "billing_signals": [{"id": f"bill-{i+1}", "signal": "Payment instrument risk", "organization_name": orgs[i % 50]["name"]} for i in range(20)],
        "verification_documents": [{"id": f"doc-{i+1}", "type": "Beneficial Ownership Declaration", "status": "pending"} for i in range(20)],
        "ownership_structures": [{"id": f"own-{i+1}", "entity": f"{NAMES[i % 50].split()[0]} Holdings Ltd", "confidence": 45 + i % 50} for i in range(20)],
    }

    (OUT / "organizations.json").write_text(json.dumps(orgs, indent=2), encoding="utf-8")
    (OUT / "integrity_cases.json").write_text(json.dumps(cases, indent=2), encoding="utf-8")
    (OUT / "weekly_summary.json").write_text(json.dumps(weekly, indent=2), encoding="utf-8")
    (OUT / "signals.json").write_text(json.dumps(signals, indent=2), encoding="utf-8")
    print(f"Generated mock data in {OUT}")


if __name__ == "__main__":
    main()
