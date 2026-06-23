# Data Model

The core object is `IntegrityCase`. It combines organization identity, account owner context, requested access, registry facts, domain and email consistency, ownership confidence, public enrichment, behavioral signals, risk scoring, recommended action, evidence events, documents, ownership structure, status, and owner assignment.

Supporting types include:

- `Organization`
- `Account`
- `RiskDriver`
- `RecommendedAction`
- `VerificationDocument`
- `OwnershipEntity`
- `EvidenceEvent`
- `ApiUsageSignal`
- `LoginSignal`
- `BillingSignal`
- `PublicEnrichmentResult`
- `WeeklySummary`

The model intentionally separates mock data, normalized schema, and public API adapters. This keeps the frontend stable while enrichment sources evolve.
