from __future__ import annotations

import base64
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Any

from utils.env import get_env, secret_status
from utils.paths import PROJECT_ROOT, ensure_data_dirs

ROOT = PROJECT_ROOT
BASE_URL = "https://api.company-information.service.gov.uk"


def api_key() -> str | None:
    return get_env("COMPANIES_HOUSE_API_KEY")


def api_key_status() -> dict[str, int | bool | str]:
    return secret_status("COMPANIES_HOUSE_API_KEY")


def request_json(path: str, timeout: int = 15) -> dict[str, Any]:
    key = api_key()
    if not key:
        raise RuntimeError("not_configured")
    token = base64.b64encode(f"{key}:".encode("utf-8")).decode("ascii")
    request = urllib.request.Request(
        f"{BASE_URL}{path}",
        headers={
            "Authorization": f"Basic {token}",
            "Accept": "application/json",
            "User-Agent": "Account Integrity Radar localhost demo",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        if exc.code in {401, 403}:
            raise RuntimeError("auth_rejected") from exc
        if exc.code == 404:
            raise RuntimeError("not_found") from exc
        if exc.code == 429:
            raise RuntimeError("rate_limited") from exc
        raise RuntimeError(f"upstream_error_http_{exc.code}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError("upstream_error") from exc


def month_only(value: str | None) -> str | None:
    if value and len(value) >= 7:
        return value[:7]
    return None


def days_since(value: str | None) -> int | None:
    if not value:
        return None
    try:
        created = datetime.fromisoformat(value).replace(tzinfo=timezone.utc)
        return max(0, (datetime.now(timezone.utc) - created).days)
    except ValueError:
        return None


def compact_address(address: dict[str, Any] | None) -> str | None:
    if not address:
        return None
    parts = [address.get("region"), address.get("country")]
    return ", ".join([part for part in parts if part]) or address.get("locality") or address.get("postal_code")


def normalize_bundle(profile: dict[str, Any], officers: dict[str, Any] | None, psc: dict[str, Any] | None, filing: dict[str, Any] | None, submitted_name: str | None = None) -> dict[str, Any]:
    officer_items = (officers or {}).get("items", [])
    psc_items = (psc or {}).get("items", [])
    warnings: list[str] = []
    if profile.get("company_status") and profile.get("company_status") != "active":
        warnings.append("company inactive/dissolved")
    if not officers:
        warnings.append("officer data unavailable")
    if not psc:
        warnings.append("PSC data unavailable")
    age = days_since(profile.get("date_of_creation"))
    if age is not None and age < 180:
        warnings.append("very recently incorporated")
    return {
        "source_name": "Companies House",
        "source_type": "public_registry",
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "lookup_status": "success",
        "verification_completeness_score": 75,
        "match_confidence": 85 if submitted_name else 75,
        "submitted_name": submitted_name,
        "matched_name": profile.get("company_name"),
        "company_number": profile.get("company_number"),
        "company_status": profile.get("company_status"),
        "company_type": profile.get("type"),
        "date_of_creation": profile.get("date_of_creation"),
        "company_age_days": age,
        "jurisdiction": profile.get("jurisdiction"),
        "registered_office_address": compact_address(profile.get("registered_office_address")),
        "sic_codes": profile.get("sic_codes", []),
        "officers_count": (officers or {}).get("total_results", len(officer_items)),
        "active_officers_count": (officers or {}).get("active_count"),
        "resigned_officers_count": (officers or {}).get("resigned_count"),
        "officer_summaries": [
            {
                "name": item.get("name"),
                "role_or_kind": item.get("officer_role", "officer"),
                "appointed_month": month_only(item.get("appointed_on")),
                "status": "ceased_or_resigned" if item.get("resigned_on") else "active",
                "nationality_or_country": item.get("nationality") or item.get("country_of_residence"),
            }
            for item in officer_items[:6]
        ],
        "psc_count": (psc or {}).get("total_results", len(psc_items)),
        "psc_summary": [
            {
                "name": item.get("name"),
                "role_or_kind": item.get("kind", "psc"),
                "appointed_month": month_only(item.get("notified_on")),
                "status": "ceased_or_resigned" if item.get("ceased_on") else "active",
                "nationality_or_country": item.get("nationality") or item.get("country_of_residence"),
            }
            for item in psc_items[:6]
        ],
        "psc_available": psc is not None,
        "filing_history_available": bool((filing or {}).get("total_count") or (filing or {}).get("items")),
        "source_reference": f"{BASE_URL}/company/{profile.get('company_number')}",
        "warnings": warnings,
        "raw_snapshot_available": False,
    }


def fetch_company_bundle(company_number: str, submitted_name: str | None = None) -> dict[str, Any]:
    profile = request_json(f"/company/{urllib.parse.quote(company_number)}")
    time.sleep(0.2)
    try:
        officers = request_json(f"/company/{urllib.parse.quote(company_number)}/officers?items_per_page=50")
    except RuntimeError:
        officers = None
    time.sleep(0.2)
    try:
        psc = request_json(f"/company/{urllib.parse.quote(company_number)}/persons-with-significant-control?items_per_page=50")
    except RuntimeError:
        psc = None
    time.sleep(0.2)
    try:
        filing = request_json(f"/company/{urllib.parse.quote(company_number)}/filing-history?items_per_page=1")
    except RuntimeError:
        filing = None
    return normalize_bundle(profile, officers, psc, filing, submitted_name)


def search_companies(name: str) -> list[dict[str, Any]]:
    response = request_json(f"/search/companies?q={urllib.parse.quote(name)}")
    return [
        {
            "company_number": item.get("company_number"),
            "title": item.get("title"),
            "company_status": item.get("company_status"),
            "company_type": item.get("company_type"),
            "date_of_creation": item.get("date_of_creation"),
            "address_snippet": item.get("address_snippet"),
            "source_name": "Companies House",
        }
        for item in response.get("items", [])[:10]
    ]


def print_setup_and_exit() -> None:
    ensure_data_dirs()
    print(json.dumps({
        "ok": False,
        "error_code": "not_configured",
        "message": "COMPANIES_HOUSE_API_KEY is not configured. Add it to .env.local.",
        "windows_setup": [
            "copy .env.example .env.local",
            "notepad .env.local",
            "npm run test:companies-house -- 00000006",
        ],
    }, indent=2))
    sys.exit(0)
