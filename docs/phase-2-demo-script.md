# Phase 2 Demo Script

The dashboard still works fully in mock mode with no API keys.

Phase 2 adds live public company registry verification. The first real source is Companies House, called only from server-side routes or local scripts so API keys are never exposed to the browser.

In the Organization Verification area, the demo case still uses fictional internal telemetry. The Public Registry Lookup section is separate and neutral. It lets me search for a real UK company, select a Companies House result, and display normalized public registry evidence such as status, date of creation, jurisdiction, officer counts, PSC counts, and filing-history availability.

This separation is deliberate: real public registry evidence helps verify legitimacy, but it does not itself prove fraud or abuse. In a real Account & Platform Integrity setting, registry evidence would be combined with internal signals such as login risk, API usage, billing patterns, support escalations, and linked-account clusters.

The workflow supports human review and escalation rather than automatic enforcement.
