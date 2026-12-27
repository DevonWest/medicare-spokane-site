// Spokane County, WA, CMS Landscape snapshots CY2026 (Sep 2026) and CY2027
// (Nov 2026, checked against Dec 2026 changes). One row per full contract,
// plan and segment code. Source names preserved. The Oct 1 national crosswalk
// matches the first two parts only. Keep every destination of a split record.
type Costs = [monthlyPlanPremium: number, annualInNetworkMedicalLimit: number];
export type CountyPlan = {
  id: string;
  kind: "MA" | "MA-PD" | "SNP";
  before?: string;
  after?: string;
  status: "added" | "ended" | "expanded" | "reduced" | "renewed" | "consolidated" | "multiple";
  destinations?: string[];
  // Costs used for market statistics only, limited to non-SNP MA-PD.
  cost2026?: Costs;
  cost2027?: Costs;
};

export const spokanePlans: readonly CountyPlan[] = [
  {id: "H0029-007-000", kind: "SNP", before: "Wellcare Dual Liberty Sync (HMO-POS D-SNP)", after: "Wellcare Coordinated Care Dual Liberty Sync (HMO D-SNP)", status: "expanded"},
  {id: "H0029-008-000", kind: "SNP", before: "Wellcare Dual Access (HMO-POS D-SNP)", after: "Wellcare Coordinated Care Dual Access (HMO-POS D-SNP)", status: "expanded"},
  {id: "H0029-009-000", kind: "MA-PD", before: "Wellcare Giveback (HMO-POS)", status: "ended", cost2026: [0, 9250]},
  {id: "H0029-010-000", kind: "SNP", before: "Wellcare Dual Reserve (HMO-POS D-SNP)", status: "ended"},
  {id: "H0029-011-000", kind: "MA-PD", before: "Wellcare Simple (HMO-POS)", status: "ended", cost2026: [0, 6500]},
  {id: "H0710-030-000", kind: "SNP", before: "UHC Care Advantage WA-E001 (PPO I-SNP)", after: "UHC Care Advantage WA-E001 (PPO I-SNP)", status: "renewed"},
  {id: "H0710-031-000", kind: "SNP", before: "UHC Nursing Home Plan WA-F001 (PPO I-SNP)", after: "UHC Nursing Home Plan WA-F001 (PPO I-SNP)", status: "renewed"},
  {id: "H1036-306-000", kind: "SNP", before: "Humana Gold Plus - Diabetes and Heart (HMO C-SNP)", after: "Humana Gold Plus - Diabetes and Heart (HMO C-SNP)", status: "renewed"},
  {id: "H1036-319-000", kind: "MA-PD", before: "Humana Gold Plus Giveback H1036-319 (HMO)", after: "Humana Essentials Plus Giveback (HMO)", status: "renewed", cost2026: [0, 8800], cost2027: [0, 9050]},
  {id: "H1036-324-000", kind: "SNP", before: "Humana Gold Plus SNP-DE H1036-324 (HMO D-SNP)", status: "ended"},
  {id: "H1036-326-000", kind: "SNP", before: "Humana Gold Plus SNP-DE H1036-326 (HMO D-SNP)", status: "ended"},
  {id: "H1278-028-000", kind: "MA-PD", before: "AARP Medicare Advantage from UHC WA-0001 (PPO)", status: "ended", cost2026: [0, 7900]},
  {id: "H1894-002-000", kind: "SNP", before: "Wellpoint Full Dual Advantage (HMO D-SNP)", status: "multiple", destinations: ["H8849-015", "H8849-017"]},
  {id: "H1894-011-000", kind: "SNP", before: "Wellpoint Dual Advantage (HMO D-SNP)", status: "reduced", destinations: ["H8849-016"]},
  {id: "H2001-078-000", kind: "SNP", before: "UHC Dual Complete WA-S1 (PPO D-SNP)", after: "UHC Dual Complete WA-S1 (PPO D-SNP)", status: "expanded"},
  {id: "H2001-079-000", kind: "SNP", before: "UHC Dual Complete WA-Q1 (PPO D-SNP)", after: "UHC Dual Complete WA-Q1 (PPO D-SNP)", status: "expanded"},
  {id: "H2001-080-000", kind: "SNP", before: "UHC Dual Complete WA-V2 (PPO D-SNP)", after: "UHC Dual Advantage WA-V2 (PPO D-SNP)", status: "expanded"},
  {id: "H2001-137-000", kind: "MA-PD", before: "AARP Medicare Advantage from UHC WA-17 (PPO)", status: "ended", cost2026: [0, 6500]},
  {id: "H2001-147-000", kind: "MA-PD", after: "AARP Medicare Advantage from UHC WA-19 (PPO)", status: "added", cost2027: [0, 7150]},
  {id: "H3748-019-000", kind: "MA", after: "Aetna Medicare Eagle (HMO)", status: "added"},
  {id: "H3805-033-000", kind: "MA-PD", before: "AARP Medicare Advantage Essentials from UHC WA-8 (HMO-POS)", after: "AARP Medicare Advantage from UHC WA-8 (HMO-POS)", status: "renewed", cost2026: [0, 5500], cost2027: [0, 7150]},
  {id: "H3805-034-000", kind: "MA-PD", before: "AARP Medicare Advantage from UHC WA-0009 (HMO-POS)", status: "ended", cost2026: [28, 4200]},
  {id: "H3805-035-000", kind: "MA", before: "AARP Medicare Advantage Patriot No Rx WA-MA02 (HMO-POS)", after: "AARP Medicare Advantage Patriot No Rx WA-MA02 (HMO-POS)", status: "expanded"},
  {id: "H3805-043-000", kind: "SNP", before: "UHC Complete Care WA-13 (HMO-POS C-SNP)", status: "ended"},
  {id: "H3805-045-000", kind: "MA-PD", before: "AARP Medicare Advantage Extras from UHC WA-15 (HMO-POS)", after: "AARP Medicare Advantage from UHC WA-15 (HMO-POS)", status: "renewed", cost2026: [0, 6700], cost2027: [28, 7150]},
  {id: "H3805-050-000", kind: "SNP", after: "UHC Complete Care Support WA-2A (HMO-POS C-SNP)", status: "added"},
  {id: "H3931-197-000", kind: "MA-PD", before: "Aetna Medicare Signature (HMO)", after: "Aetna Medicare Signature (HMO)", status: "renewed", cost2026: [0, 6750], cost2027: [0, 7150]},
  {id: "H4026-001-000", kind: "MA-PD", before: "SCAN Classic WA (HMO)", after: "SCAN Classic WA (HMO)", status: "consolidated", cost2026: [0, 6700], cost2027: [1, 7150]},
  {id: "H4026-002-000", kind: "MA-PD", before: "SCAN MyChoice WA (HMO)", status: "consolidated", destinations: ["H4026-001"], cost2026: [0, 6700]},
  {id: "H4407-033-000", kind: "MA-PD", before: "HealthSpring Preferred (HMO)", after: "HealthSpring Preferred (HMO)", status: "renewed", cost2026: [0, 4200], cost2027: [0, 7150]},
  {id: "H5008-015-000", kind: "SNP", before: "UHC Dual Complete WA-V001 (HMO-POS D-SNP)", after: "UHC Dual Advantage WA-V1 (HMO-POS D-SNP)", status: "reduced"},
  {id: "H5008-018-000", kind: "SNP", before: "UHC Dual Complete WA-S3 (HMO-POS D-SNP)", after: "UHC Dual Complete WA-S3 (HMO-POS D-SNP)", status: "reduced"},
  {id: "H5008-019-000", kind: "SNP", before: "UHC Dual Complete WA-Q2 (HMO-POS D-SNP)", after: "UHC Dual Complete WA-Q2 (HMO-POS D-SNP)", status: "reduced"},
  {id: "H5050-001-000", kind: "MA", before: "Kaiser Permanente Medicare Advantage Basic (HMO)", after: "Kaiser Permanente Medicare Advantage Basic (HMO)", status: "reduced"},
  {id: "H5050-019-000", kind: "MA-PD", before: "Kaiser Permanente Medicare Advantage Columbia (HMO)", after: "Kaiser Permanente Medicare Advantage Columbia (HMO)", status: "renewed", cost2026: [67, 3950], cost2027: [85, 3950]},
  {id: "H5050-021-000", kind: "MA-PD", before: "Kaiser Permanente Medicare Advantage Centennial (HMO)", after: "Kaiser Permanente Medicare Advantage Centennial (HMO)", status: "renewed", cost2026: [0, 4950], cost2027: [0, 6600]},
  {id: "H5216-048-000", kind: "MA-PD", before: "HumanaChoice H5216-048 (PPO)", after: "HumanaChoice H5216-048 (PPO)", status: "reduced", cost2026: [87, 6750], cost2027: [97, 7000]},
  {id: "H5216-402-000", kind: "SNP", before: "Humana Together in Health (PPO I-SNP)", status: "ended"},
  {id: "H5216-426-000", kind: "MA-PD", before: "HumanaChoice H5216-426 (PPO)", status: "ended", cost2026: [0, 7050]},
  {id: "H5216-427-001", kind: "MA", before: "Humana USAA Honor Giveback (PPO)", after: "Humana USAA Honor Giveback (PPO)", status: "reduced"},
  {id: "H5216-428-001", kind: "MA-PD", before: "HumanaChoice H5216-428 (PPO)", after: "Humana Value Choice (PPO)", status: "renewed", cost2026: [0, 5800], cost2027: [0, 6050]},
  {id: "H5216-455-000", kind: "MA", before: "Humana USAA Honor Giveback (PPO)", after: "Humana USAA Honor Giveback (PPO)", status: "reduced"},
  {id: "H5521-330-000", kind: "MA", before: "Aetna Medicare Eagle (PPO)", after: "Aetna Medicare Eagle (PPO)", status: "reduced"},
  {id: "H5521-431-000", kind: "MA-PD", before: "Aetna Medicare Signature Extra (PPO)", after: "Aetna Medicare Signature (PPO)", status: "reduced", cost2026: [0, 6900], cost2027: [0, 8900]},
  {id: "H5521-686-000", kind: "MA-PD", before: "Aetna Medicare Enhanced (PPO)", after: "Aetna Medicare Enhanced (PPO)", status: "renewed", cost2026: [48, 6900], cost2027: [68, 7500]},
  {id: "H5619-061-000", kind: "MA-PD", before: "Humana Gold Plus H5619-061 (HMO)", after: "Humana Gold Plus H5619-061 (HMO)", status: "consolidated", cost2026: [63, 4200], cost2027: [86, 4200]},
  {id: "H5619-143-000", kind: "MA-PD", before: "Humana Gold Plus H5619-143 (HMO)", after: "Humana Gold Plus H5619-143 (HMO)", status: "renewed", cost2026: [0, 5500], cost2027: [0, 6000]},
  {id: "H5619-165-000", kind: "SNP", before: "Humana Dual Select H5619-165 (HMO D-SNP)", after: "Humana Dual Select H5619-165 (HMO D-SNP)", status: "expanded"},
  {id: "H5619-166-000", kind: "SNP", before: "Humana Gold Plus SNP-DE H5619-166 (HMO D-SNP)", after: "Humana Dual Select H5619-166 (HMO D-SNP)", status: "expanded"},
  {id: "H5619-167-000", kind: "SNP", before: "Humana Gold Plus SNP-DE H5619-167 (HMO D-SNP)", after: "Humana Gold Plus SNP-DE H5619-167 (HMO D-SNP)", status: "reduced"},
  {id: "H5823-010-000", kind: "SNP", before: "Molina Medicare Complete Care Select (HMO D-SNP)", status: "ended"},
  {id: "H5823-013-002", kind: "SNP", before: "Molina Medicare Complete Care (HMO D-SNP)", after: "Molina Medicare Complete Care (HMO D-SNP)", status: "renewed"},
  {id: "H5823-015-000", kind: "SNP", after: "Molina Medicare Elect (HMO D-SNP)", status: "added"},
  {id: "H5826-014-000", kind: "SNP", before: "Community Health Plan of WA Dual Complete (HMO D-SNP)", after: "Community Health Plan of WA Dual Complete (HMO D-SNP)", status: "renewed"},
  {id: "H5826-017-000", kind: "SNP", before: "Community Health Plan of WA Dual Select (HMO D-SNP)", after: "Community Health Plan of WA Dual Select (HMO D-SNP)", status: "renewed"},
  {id: "H5965-003-000", kind: "MA", before: "Wellcare Patriot Giveback Open (PPO)", status: "ended"},
  {id: "H5965-004-000", kind: "SNP", before: "Wellcare Dual Liberty Sync Open (PPO D-SNP)", status: "ended"},
  {id: "H5965-006-000", kind: "SNP", before: "Wellcare Dual Access Open (PPO D-SNP)", status: "ended"},
  {id: "H6194-001-000", kind: "MA-PD", after: "MultiCare Health Plan Evergreen Enhanced (HMO)", status: "added", cost2027: [0, 7150]},
  {id: "H6194-002-000", kind: "MA-PD", after: "MultiCare Health Plan Evergreen Essential (HMO)", status: "added", cost2027: [0, 7150]},
  {id: "H7617-016-000", kind: "MA-PD", before: "HumanaChoice H7617-016 (PPO)", after: "HumanaChoice H7617-016 (PPO)", status: "expanded", cost2026: [87, 6750], cost2027: [110, 7000]},
  {id: "H7617-019-000", kind: "MA-PD", before: "HumanaChoice H7617-019 (PPO)", status: "ended", cost2026: [0, 7050]},
  {id: "H7617-021-000", kind: "MA", before: "Humana USAA Honor Giveback (PPO)", after: "Humana USAA Honor Giveback (PPO)", status: "expanded"},
  {id: "H8849-015-000", kind: "SNP", after: "Wellpoint Full Dual Advantage (HMO D-SNP)", status: "added"},
  {id: "H8849-016-000", kind: "SNP", after: "Wellpoint Dual Advantage (HMO D-SNP)", status: "added"},
  {id: "H8849-017-000", kind: "SNP", after: "Wellpoint Dual Advantage Plus (HMO D-SNP)", status: "added"},
  {id: "H9047-035-000", kind: "MA", before: "Providence Medicare Reverence (HMO-POS)", status: "ended"},
  {id: "H9047-063-000", kind: "MA-PD", before: "Providence Medicare Pine + Rx (HMO)", status: "ended", cost2026: [0, 6750]},
];

function market(year: 2026 | 2027) {
  const listings = spokanePlans.filter((p) => year === 2026 ? p.before : p.after);
  const costs = listings.flatMap((p) => {
    const pair = year === 2026 ? p.cost2026 : p.cost2027;
    return pair ? [pair] : [];
  });
  const limits = costs.map(([, limit]) => limit).sort((a, b) => a - b);
  const mid = Math.floor(limits.length / 2);
  return {
    total: listings.length,
    mapd: costs.length,
    medicalOnly: listings.filter((p) => p.kind === "MA").length,
    snp: listings.filter((p) => p.kind === "SNP").length,
    zeroPremium: costs.filter(([premium]) => premium === 0).length,
    medianLimit: limits.length % 2 ? limits[mid] : (limits[mid - 1] + limits[mid]) / 2,
  };
}

export const market2026 = market(2026);
export const market2027 = market(2027);

const compact = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

export function findSpokanePlans(query: string) {
  if (!query.trim()) return spokanePlans;
  const needle = compact(query);
  if (!needle) return [];
  // Keep public codes intact. For example, "WA-8" must not match every
  // Washington plan with an 8 anywhere in its contract number.
  const tokens = (query.toLowerCase().match(/h\d{4}(?:[ -]?\d{3}){0,2}|wa[ -]?[a-z]{0,2}\d+[a-z]?|[a-z0-9]+/g) ?? []).map(compact);
  return spokanePlans.filter(({ id, before, after }) => {
    const publicCode = compact(id);
    if (/^h[0-9]+$/.test(needle)) return publicCode.startsWith(needle);
    if (/^\d+$/.test(needle) && publicCode.includes(needle)) return true;
    return [before, after].some((name) => {
      if (!name) return false;
      const aliases = /\bUHC\b/.test(name) ? " UnitedHealthcare" :
        name.startsWith("Community Health Plan") ? " CHPW" : "";
      const label = compact(name + aliases);
      return tokens.every((token) => {
        if (/^h\d{4}/.test(token)) return publicCode.startsWith(token);
        if (/^wa[a-z]{0,2}\d/.test(token)) return new RegExp(token + "(?![0-9])").test(label);
        return label.includes(token);
      });
    });
  });
}
