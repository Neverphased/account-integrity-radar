import type { EnrichmentAdapter } from "@/lib/adapters/types";
import { companiesHouseAdapter } from "@/lib/adapters/companiesHouseAdapter";
import { croAdapter } from "@/lib/adapters/croAdapter";
import { gleifLeiAdapter } from "@/lib/adapters/gleifLeiAdapter";
import { openCorporatesAdapter } from "@/lib/adapters/openCorporatesAdapter";
import { openSanctionsAdapter } from "@/lib/adapters/openSanctionsAdapter";
import { urlhausAdapter } from "@/lib/adapters/urlhausAdapter";
import { urlscanAdapter } from "@/lib/adapters/urlscanAdapter";
import { viesVatAdapter } from "@/lib/adapters/viesVatAdapter";
import { whoisDomainAdapter } from "@/lib/adapters/whoisDomainAdapter";

export const adapters: EnrichmentAdapter[] = [
  companiesHouseAdapter,
  croAdapter,
  openCorporatesAdapter,
  gleifLeiAdapter,
  viesVatAdapter,
  openSanctionsAdapter,
  urlscanAdapter,
  urlhausAdapter,
  whoisDomainAdapter
];
