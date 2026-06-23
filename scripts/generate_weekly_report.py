from __future__ import annotations

from utils.paths import GENERATED_DATA_DIR, REPORTS_DIR, ensure_data_dirs

REPORT = """# Weekly Account Integrity Report

## Executive summary

Mock account-integrity review volume increased this week, led by API abuse and organization legitimacy signals.

## Recommended actions

- Prioritize compliance review for possible screening matches.
- Rotate high-risk API tokens where sharing is suspected.
- Request more verification for low ownership confidence.
- Keep linked-account clusters in monitoring until reviewed.

## Phase 3 decision quality

- Review reason codes driving high-impact decisions.
- Confirm audit trail coverage for access restrictions and appeals.
- Monitor SLA performance and escalation outcomes.
- Track overturned decisions and calibration lessons.
- Recommend playbooks for API token sharing, linked-account clusters, and company legitimacy review.

## Limitations

This generated report uses fictional localhost data only.
"""


def main() -> None:
    ensure_data_dirs()
    (GENERATED_DATA_DIR / "weekly_report.md").write_text(REPORT, encoding="utf-8")
    (REPORTS_DIR / "weekly_report.md").write_text(REPORT, encoding="utf-8")
    print(f"Generated {GENERATED_DATA_DIR / 'weekly_report.md'}")


if __name__ == "__main__":
    main()
