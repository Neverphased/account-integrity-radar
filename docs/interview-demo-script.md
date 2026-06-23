# Interview Demo Script

I built this as a defensive account-integrity workflow to show how I would approach fraud/risk work: ingest account and organization signals, enrich them with public legitimacy indicators, apply transparent risk scoring, and convert them into a high-risk case queue with recommended actions and escalation paths.

In the first screen, I would show the Integrity Risk Pulse as the executive view: volume reviewed, high-risk fictional demo cases, escalations, restrictions, risk buckets, and the top drivers behind the week-over-week movement. I would call out that the app is safe to run without API keys in mock mode.

Then I would open Organization Verification using Northstar AI Solutions Ltd. This demonstrates the analyst workflow: company profile, domain and email consistency, ownership evidence, verification documents, timeline events, and a recommended escalation to compliance. I would also show the Public Registry Lookup tab to explain that real Companies House records are displayed only as neutral verification evidence, never as mock abuse labels.

Next I would show Account Access & API Abuse, where the same case model supports platform integrity signals such as suspicious sign-ins, token sharing, rapid key creation, high-privilege scopes, billing failures, and linked-account clusters.

Finally, I would use the High-Risk Case Queue and Case Investigation workspace to explain operational prioritization: sort by risk score, open a case, review reason codes, inspect the linked-entity graph, follow the escalation workflow, record audit events, and track appeal or re-review outcomes. The important design choice is that the app supports human-reviewed decision support rather than automated enforcement, while the adapter layer is ready for public registry, LEI, sanctions, URL, and WHOIS enrichment.
