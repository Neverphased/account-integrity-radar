import { AppShell } from "@/components/layout/AppShell";
import { PublicRegistryLookup } from "@/components/case/PublicRegistryLookup";

export default function PublicRegistryLookupPage() {
  return (
    <AppShell title="Public Registry Lookup" subtitle="Neutral Companies House verification evidence for real UK public company records.">
      <PublicRegistryLookup />
    </AppShell>
  );
}
