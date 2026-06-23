# Risk Scoring Methodology

Risk scores are transparent and capped at 100.

- +20 if company is newly incorporated.
- +20 if company status is inactive, dissolved, or unverified.
- +15 if admin email domain does not match company or website domain.
- +15 if website domain is very new.
- +20 if sanctions or watchlist screening returns possible match or needs review.
- +15 if ownership confidence is low.
- +15 if suspicious login geography is detected.
- +15 if API usage spikes sharply after onboarding.
- +10 if billing or payment risk is present.
- +10 if impersonation signal is present.
- +10 if linked account cluster size is high.

Buckets:

- 0-39 Low
- 40-69 Medium
- 70-84 High
- 85-100 Critical

The score supports prioritization. It is not an automated enforcement decision and must be reviewed by an analyst for material account actions.

## Phase 2 Registry Evidence Scoring

Live public registry lookup does not produce a fraud risk score. It produces a neutral verification completeness score and registry confidence.

Signals include:

- company exists
- company status is active
- date of creation is available
- officer data is available
- PSC data is available
- jurisdiction is available
- submitted name matches registry name
- registered office region/country is available
- SIC codes are available

Warnings can include company not found, company inactive or dissolved, very recently incorporated, submitted name mismatch, PSC data unavailable, officer data unavailable, or jurisdiction mismatch.

For mock and hybrid cases, the app can still calculate a final demo risk score from fictional internal telemetry. The UI must keep that mock telemetry separate from public registry evidence.
