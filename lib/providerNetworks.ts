export type ProviderNetworkStatus =
  | "listed"
  | "limited"
  | "discontinued"
  | "pending"
  | "not-listed"
  | "not-in-network";

export interface ProviderNetworkSource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  checkedAt: `${number}-${number}-${number}`;
}

export interface ProviderSystem {
  id: string;
  name: string;
  shortName: string;
  area: string;
  summary: string;
  detailPath?: `/${string}`;
  note?: string;
}

export interface ProviderNetworkEntry {
  id: string;
  systemId: ProviderSystem["id"];
  carrier: string;
  status: ProviderNetworkStatus;
  productScope: string;
  detail: string;
  sourceIds: ProviderNetworkSource["id"][];
}

export const PROVIDER_NETWORK_GUIDE_PATH =
  "/spokane-medicare-provider-networks" as const;
export const PROVIDER_NETWORK_CHECKED_AT = "2026-08-25" as const;
export const PROVIDER_NETWORK_CHECKED_LABEL = "August 25, 2026";

export const PROVIDENCE_CHECKED_AT = "2026-11-22" as const;
export const PROVIDENCE_CHECKED_LABEL = "November 22, 2026";
export const PROVIDENCE_AETNA_CHECKED_AT = "2026-12-26" as const;

export const INLAND_IMAGING_CHECKED_AT = "2026-12-22" as const;
export const INLAND_IMAGING_CHECKED_LABEL = "December 22, 2026";
export const inlandImagingScanAnswer =
  "Inland Imaging lists SCAN Health under “Plans not in network.” Before scheduling, ask SCAN about your exact plan, the imaging location and the group reading the scan for your date of service.";
export const inlandImagingPlanSummary =
  "Inland Imaging lists Traditional Medicare in Washington and names Medicare Advantage products from Aetna, Asuris/Regence, CHPW, Kaiser, PacificSource, Premera and UnitedHealthcare. Confirm your specific plan, location and radiologist before your visit.";

export const evergreenPlanSource = {
  id: "multicare-evergreen-2027",
  title: "Spokane County Evergreen HMO plan documents and provider directory",
  publisher: "MultiCare Health Plan",
  url: "https://www.multicarehealthplan.com/explore-to-enroll/",
  checkedAt: "2026-12-07",
} as const;

export const providerNetworkSources: readonly ProviderNetworkSource[] = [
  evergreenPlanSource,
  {
    id: "uhc-providence-2027",
    title: "Providence Health in Oregon and Washington: 2027 network announcement",
    publisher: "UnitedHealthcare",
    url: "https://www.uhc.com/providencepnw",
    checkedAt: PROVIDENCE_CHECKED_AT,
  },
  {
    id: "providence-uhc-washington",
    title: "2027 UnitedHealthcare network changes in Washington",
    publisher: "Providence",
    url: "https://blog.providence.org/eastern-washington/changes-to-unitedhealthcare-medicare-advantage-plans-in-washington",
    checkedAt: PROVIDENCE_CHECKED_AT,
  },
  {
    id: "providence-plan-exit",
    title: "Providence Medicare Advantage coverage ends December 31, 2026",
    publisher: "Providence Health Assurance",
    url: "https://www.providencehealthplan.com/medicare/medicare-advantage-plans",
    checkedAt: PROVIDENCE_CHECKED_AT,
  },
  {
    id: "asuris-spokane-exit",
    title: "January 2026 provider bulletin (PDF)",
    publisher: "Asuris Northwest Health",
    url: "https://beonbrand.getbynder.com/m/60612dbe0b8cc8e7/original/The-Bulletin-January-2026.pdf",
    checkedAt: PROVIDENCE_CHECKED_AT,
  },
  {
    id: "aetna-provider-directory",
    title: "Find a provider by Medicare plan and year",
    publisher: "Aetna Medicare",
    url: "https://www.aetna.com/medicare/find-provider.html",
    checkedAt: PROVIDENCE_AETNA_CHECKED_AT,
  },
  {
    id: "multicare-accepted-plans",
    title: "Accepted Health Insurance Plans",
    publisher: "MultiCare Health System",
    url: "https://www.multicare.org/patient-resources/billing/insurance/accepted-health-plans/",
    checkedAt: PROVIDER_NETWORK_CHECKED_AT,
  },
  {
    id: "multicare-molina-update",
    title: "MultiCare and Molina Healthcare Plans: Important Network Update",
    publisher: "MultiCare Health System",
    url: "https://www.multicare.org/molina-healthcare-plans/",
    checkedAt: PROVIDER_NETWORK_CHECKED_AT,
  },
  {
    id: "scan-multicare-network",
    title: "MultiCare Health System Joins SCAN Health Plan Network",
    publisher: "SCAN Health Plan",
    url: "https://www.scanhealthplan.com/about-scan/press-releases/multicare-health-system",
    checkedAt: PROVIDER_NETWORK_CHECKED_AT,
  },
  {
    id: "providence-washington-medicare",
    title: "2027 Medicare plans in Eastern Washington",
    publisher: "Providence",
    url: "https://www.providence.org/lp/wamt-medicare",
    checkedAt: PROVIDENCE_CHECKED_AT,
  },
  {
    id: "chas-accepted-plans",
    title: "Insurance and Payment: Medicare Advantage Plans Accepted",
    publisher: "CHAS Health",
    url: "https://chas.org/for-patients/insurance-payment/",
    checkedAt: PROVIDER_NETWORK_CHECKED_AT,
  },
  {
    id: "kootenai-humana-update",
    title: "Humana Medicare Advantage Network Update",
    publisher: "Kootenai Health",
    url: "https://www.kh.org/humana/",
    checkedAt: PROVIDER_NETWORK_CHECKED_AT,
  },
  {
    id: "kootenai-regence-update",
    title: "Regence BlueShield Agreement Frequently Asked Questions",
    publisher: "Kootenai Health",
    url: "https://www.kh.org/regence-faq/",
    checkedAt: PROVIDER_NETWORK_CHECKED_AT,
  },
  {
    id: "inland-imaging-contracted-payers",
    title: "Medical Providers and Contracted Payers",
    publisher: "Inland Imaging",
    url: "https://www.inlandimaging.com/medical-providers-and-contracted-payers/",
    checkedAt: INLAND_IMAGING_CHECKED_AT,
  },
  {
    id: "inland-imaging-billing",
    title: "Billing and Insurance Guidance",
    publisher: "Inland Imaging",
    url: "https://www.inlandimaging.com/billing/",
    checkedAt: INLAND_IMAGING_CHECKED_AT,
  },
] as const;

export const providerNetworkLastModified = providerNetworkSources
  .map((source) => source.checkedAt)
  .sort()
  .at(-1);

export const providerSystems: readonly ProviderSystem[] = [
  {
    id: "providence-spokane",
    name: "Providence Spokane",
    shortName: "Providence",
    area: "Spokane · 2027 plan year",
    summary:
      "Check the 2027 plan for your Spokane clinic, specialist and hospital. Providence Sacred Heart Medical Center and Providence Holy Family Hospital are listed in Providence’s Eastern Washington guide.",
    detailPath: "/providence-medicare-advantage-plans-spokane",
    note:
      "Providence says its primary-care clinics are currently closed to new patients with Medicare PPO plans. Existing patients can ask their clinic about continued care under their exact plan.",
  },
  {
    id: "multicare-spokane",
    name: "MultiCare and Rockwood Clinic",
    shortName: "MultiCare / Rockwood",
    area: "Spokane County",
    summary:
      "MultiCare hospitals, Rockwood Clinic, and other MultiCare providers in Spokane County. MultiCare publishes product-level Medicare Advantage participation for Spokane County.",
    detailPath: "/multicare-medicare-advantage-plans-spokane",
  },
  {
    id: "chas-health",
    name: "CHAS Health",
    shortName: "CHAS Health",
    area: "Spokane and Inland Northwest clinics",
    summary:
      "CHAS Health publishes separate medical and dental participation information for Medicare Advantage carriers serving its community health centers.",
  },
  {
    id: "kootenai-health",
    name: "Kootenai Health",
    shortName: "Kootenai Health",
    area: "Coeur d'Alene and North Idaho",
    summary:
      "A cross-border reference for Spokane-area residents who receive care in North Idaho. Washington plan networks may treat Idaho providers differently, so the exact plan must be checked.",
  },
  {
    id: "inland-imaging",
    name: "Inland Imaging",
    shortName: "Inland Imaging",
    area: "Spokane and the Inland Northwest",
    summary:
      "Inland Imaging's official contracted-payer page lists Medicare products for its LLC and Integra professional-services contracts. Facility, radiologist, product, and location contracts can differ.",
    detailPath: "/inland-imaging-medicare-plans-spokane",
    note:
      "Inland Imaging operates multiple entities and publishes separate LLC/Integra professional-services and PS-only contract sections. Confirm the exact imaging location, billing entity, service, and plan before care.",
  },
] as const;

export const providerNetworkEntries: readonly ProviderNetworkEntry[] = [
  {
    id: "providence-aetna",
    systemId: "providence-spokane",
    carrier: "Aetna Medicare Advantage",
    status: "limited",
    productScope: "Selected HMO and PPO plans at Sacred Heart and Holy Family",
    detail:
      "Aetna’s 2027 directory lists Providence Sacred Heart Medical Center (101 W 8th Ave) and Providence Holy Family Hospital (5633 N Lidgerwood St) in network for five individual Spokane County plans we checked. The HMOs are Eagle (H3748-019) and Signature (H3931-197). The PPOs are Eagle (H5521-330), Signature (H5521-431) and Enhanced (H5521-686). Check your doctor, clinic and service separately.",
    sourceIds: ["providence-washington-medicare", "aetna-provider-directory"],
  },
  {
    id: "providence-asuris",
    systemId: "providence-spokane",
    carrier: "Asuris Northwest Health",
    status: "discontinued",
    productScope: "Spokane PPO plans ended December 31, 2025",
    detail:
      "Asuris discontinued its Spokane County Medicare Advantage PPO plans effective January 1, 2026. Those plans are unavailable for 2027.",
    sourceIds: ["asuris-spokane-exit"],
  },
  {
    id: "providence-cigna",
    systemId: "providence-spokane",
    carrier: "HealthSpring (formerly Cigna)",
    status: "limited",
    productScope: "HMO",
    detail:
      "Providence lists HealthSpring HMO for Eastern Washington. Check your Spokane doctor under the plan’s current name.",
    sourceIds: ["providence-washington-medicare"],
  },
  {
    id: "providence-chpw",
    systemId: "providence-spokane",
    carrier: "Community Health Plan of Washington",
    status: "limited",
    productScope: "Dual Eligible Special Needs Plan (D-SNP)",
    detail:
      "Check the CHPW D-SNP directory for your Providence clinic and medical group.",
    sourceIds: ["providence-washington-medicare"],
  },
  {
    id: "providence-humana",
    systemId: "providence-spokane",
    carrier: "Humana",
    status: "listed",
    productScope: "Medicare Advantage, including D-SNP and C-SNP",
    detail:
      "Check the exact Humana plan for your county, physician and hospital.",
    sourceIds: ["providence-washington-medicare"],
  },
  {
    id: "providence-kaiser",
    systemId: "providence-spokane",
    carrier: "Kaiser Foundation Health Plan of Washington",
    status: "listed",
    productScope: "Medicare Advantage",
    detail:
      "Confirm the Spokane facility and any referral requirements with Kaiser.",
    sourceIds: ["providence-washington-medicare"],
  },
  {
    id: "providence-molina",
    systemId: "providence-spokane",
    carrier: "Molina Healthcare of Washington",
    status: "limited",
    productScope: "Dual Eligible Special Needs Plan (D-SNP)",
    detail:
      "Look up your Providence providers in the directory for your Molina D-SNP.",
    sourceIds: ["providence-washington-medicare"],
  },
  {
    id: "providence-pacificsource",
    systemId: "providence-spokane",
    carrier: "PacificSource",
    status: "not-listed",
    productScope: "Absent from the 2027 regional list",
    detail:
      "Contact PacificSource and the clinic if your plan directory names a Providence provider.",
    sourceIds: ["providence-washington-medicare"],
  },
  {
    id: "providence-providence-plan",
    systemId: "providence-spokane",
    carrier: "Providence Medicare Advantage",
    status: "discontinued",
    productScope: "Coverage ends December 31, 2026",
    detail:
      "Providence Health Assurance is ending its own Medicare Advantage plans. If you have one, review your nonrenewal letter and compare replacement coverage for 2027.",
    sourceIds: ["providence-plan-exit"],
  },
  {
    id: "providence-regence",
    systemId: "providence-spokane",
    carrier: "Regence BlueShield",
    status: "limited",
    productScope: "Medicare Advantage HMO",
    detail:
      "Providence lists Regence’s Medicare Advantage HMO in Eastern Washington. Check your specific plan.",
    sourceIds: ["providence-washington-medicare"],
  },
  {
    id: "providence-uhc",
    systemId: "providence-spokane",
    carrier: "AARP Medicare Advantage from UnitedHealthcare (UHC)",
    status: "limited",
    productScope: "Out of network January 1, 2027, except UHC D-SNP",
    detail:
      "Providence is leaving the network for UHC Medicare Advantage PPO, HMO, group retiree and Chronic Special Needs Plans (C-SNP). Washington UHC Dual Eligible Special Needs Plans (D-SNP) are the exception.",
    sourceIds: ["providence-uhc-washington", "uhc-providence-2027"],
  },
  {
    id: "providence-wellcare",
    systemId: "providence-spokane",
    carrier: "Wellcare",
    status: "limited",
    productScope: "Dual Eligible Special Needs Plan (D-SNP)",
    detail:
      "Check the Wellcare D-SNP directory for your Spokane care team.",
    sourceIds: ["providence-washington-medicare"],
  },
  {
    id: "providence-wellpoint",
    systemId: "providence-spokane",
    carrier: "Wellpoint",
    status: "limited",
    productScope: "D-SNP for specialists and facilities only",
    detail:
      "Providence lists Wellpoint D-SNP for specialist and facility services only. Check primary care separately.",
    sourceIds: ["providence-washington-medicare"],
  },
  {
    id: "providence-scan",
    systemId: "providence-spokane",
    carrier: "SCAN Health Plan",
    status: "not-listed",
    productScope: "Absent from the 2027 regional list",
    detail:
      "Check the SCAN directory and call your Providence clinic about the exact plan and location.",
    sourceIds: ["providence-washington-medicare"],
  },
  {
    id: "multicare-evergreen",
    systemId: "multicare-spokane",
    carrier: "MultiCare Health Plan",
    status: "listed",
    productScope: "2027 Evergreen Enhanced and Evergreen Essential HMOs",
    detail: "MultiCare Health Plan serves Spokane County. Check the exact clinician, office and hospital in the Evergreen directory before scheduling care.",
    sourceIds: [evergreenPlanSource.id],
  },
  {
    id: "multicare-aetna",
    systemId: "multicare-spokane",
    carrier: "Aetna",
    status: "limited",
    productScope: "Medicare Advantage HMO and group-retiree Medicare Advantage PPO",
    detail:
      "MultiCare's Spokane County list names Aetna Medicare Advantage HMO and group-retiree Medicare Advantage PPO products. It does not state that every Aetna PPO is included.",
    sourceIds: ["multicare-accepted-plans"],
  },
  {
    id: "multicare-scan",
    systemId: "multicare-spokane",
    carrier: "SCAN Health Plan",
    status: "listed",
    productScope: "Medicare Advantage",
    detail:
      "MultiCare lists SCAN Health Plan for Spokane County, and SCAN announced MultiCare network access in Spokane beginning January 1, 2026.",
    sourceIds: ["multicare-accepted-plans", "scan-multicare-network"],
  },
  {
    id: "multicare-uhc",
    systemId: "multicare-spokane",
    carrier: "UnitedHealthcare",
    status: "limited",
    productScope:
      "Dual Complete HMO, AARP/UnitedHealthcare Medicare Advantage HMO, and group-retiree Medicare Advantage PPO",
    detail:
      "MultiCare names these UnitedHealthcare product categories for Spokane County. Other UnitedHealthcare products need separate verification.",
    sourceIds: ["multicare-accepted-plans"],
  },
  {
    id: "multicare-humana",
    systemId: "multicare-spokane",
    carrier: "Humana",
    status: "limited",
    productScope: "Group-retiree Medicare Advantage PPO only",
    detail:
      "MultiCare lists Humana group-retiree Medicare Advantage PPO plans. Individual Humana Medicare Advantage products are not included in that Spokane County listing.",
    sourceIds: ["multicare-accepted-plans"],
  },
  {
    id: "multicare-regence",
    systemId: "multicare-spokane",
    carrier: "Regence",
    status: "limited",
    productScope: "Group PPO plans",
    detail:
      "MultiCare's Spokane County Medicare Advantage list names Regence group PPO plans. Confirm individual Regence and Asuris products separately.",
    sourceIds: ["multicare-accepted-plans"],
  },
  {
    id: "multicare-molina-dsnp",
    systemId: "multicare-spokane",
    carrier: "Molina Healthcare",
    status: "not-in-network",
    productScope: "Medicare Advantage D-SNP",
    detail:
      "MultiCare says it is no longer in network for Molina Medicare Advantage D-SNP plans effective January 1, 2026. This statement is product-specific and should not be broadened to every Molina product.",
    sourceIds: ["multicare-molina-update"],
  },
  {
    id: "chas-aetna",
    systemId: "chas-health",
    carrier: "Aetna",
    status: "limited",
    productScope: "Medicare Advantage medical: yes; dental: no",
    detail:
      "CHAS lists Aetna for Medicare Advantage medical services but not Medicare Advantage dental services.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-asuris",
    systemId: "chas-health",
    carrier: "Asuris Northwest Health",
    status: "listed",
    productScope: "Medicare Advantage medical and dental",
    detail: "CHAS lists Asuris Northwest Health for both medical and dental services.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-bcidaho",
    systemId: "chas-health",
    carrier: "Blue Cross of Idaho",
    status: "listed",
    productScope: "Medicare Advantage medical and dental",
    detail: "CHAS lists Blue Cross of Idaho for both medical and dental services.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-chpw",
    systemId: "chas-health",
    carrier: "Community Health Plan of Washington",
    status: "listed",
    productScope: "Medicare Advantage medical and dental",
    detail:
      "CHAS lists Community Health Plan of Washington for both medical and dental services.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-humana",
    systemId: "chas-health",
    carrier: "Humana",
    status: "listed",
    productScope: "Medicare Advantage medical and dental",
    detail: "CHAS lists Humana for both medical and dental services.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-molina",
    systemId: "chas-health",
    carrier: "Molina Healthcare of Washington",
    status: "listed",
    productScope: "Medicare Advantage medical and dental",
    detail:
      "CHAS lists Molina Healthcare of Washington for both medical and dental services.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-regence-idaho",
    systemId: "chas-health",
    carrier: "Regence BlueShield of Idaho",
    status: "listed",
    productScope: "Medicare Advantage medical and dental",
    detail:
      "CHAS lists Regence BlueShield of Idaho for both medical and dental services. Washington Regence products still need exact-plan confirmation.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-uhc",
    systemId: "chas-health",
    carrier: "UnitedHealthcare",
    status: "listed",
    productScope: "Medicare Advantage medical and dental",
    detail: "CHAS lists UnitedHealthcare for both medical and dental services.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-wellcare",
    systemId: "chas-health",
    carrier: "Wellcare",
    status: "listed",
    productScope: "Medicare Advantage medical and dental",
    detail: "CHAS lists Wellcare for both medical and dental services.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-wellpoint",
    systemId: "chas-health",
    carrier: "Wellpoint",
    status: "limited",
    productScope: "Medicare Advantage medical: yes; dental: no",
    detail:
      "CHAS lists Wellpoint for Medicare Advantage medical services but not Medicare Advantage dental services.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-healthspring",
    systemId: "chas-health",
    carrier: "HealthSpring (formerly Cigna)",
    status: "not-in-network",
    productScope: "Medicare Advantage",
    detail:
      "CHAS expressly says it is not in network with HealthSpring, formerly Cigna, Medicare Advantage plans.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-kaiser",
    systemId: "chas-health",
    carrier: "Kaiser",
    status: "not-in-network",
    productScope: "Medicare Advantage",
    detail: "CHAS expressly says it is not in network with Kaiser Medicare Advantage plans.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-pacificsource",
    systemId: "chas-health",
    carrier: "PacificSource",
    status: "not-in-network",
    productScope: "Medicare Advantage",
    detail:
      "CHAS expressly says it is not in network with PacificSource Medicare Advantage plans.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-providence",
    systemId: "chas-health",
    carrier: "Providence Medicare Advantage",
    status: "not-in-network",
    productScope: "Medicare Advantage",
    detail:
      "CHAS expressly says it is not in network with Providence Medicare Advantage plans.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "chas-scan",
    systemId: "chas-health",
    carrier: "SCAN Health Plan",
    status: "not-in-network",
    productScope: "Medicare Advantage",
    detail:
      "CHAS expressly says it is not in network with SCAN Health Medicare Advantage plans.",
    sourceIds: ["chas-accepted-plans"],
  },
  {
    id: "kootenai-humana",
    systemId: "kootenai-health",
    carrier: "Humana",
    status: "not-in-network",
    productScope: "Medicare Advantage",
    detail:
      "Kootenai Health says it canceled its Humana Medicare Advantage contract effective April 1, 2023. Confirm current status before relying on this cross-border reference.",
    sourceIds: ["kootenai-humana-update"],
  },
  {
    id: "kootenai-regence",
    systemId: "kootenai-health",
    carrier: "Regence",
    status: "limited",
    productScope: "Regence members; exact Washington Medicare Advantage plan must be checked",
    detail:
      "Kootenai Health says its providers and Kootenai Clinic physicians remain in network for Regence members. Confirm that a Washington Medicare Advantage product includes North Idaho care.",
    sourceIds: ["kootenai-regence-update"],
  },
  {
    id: "inland-imaging-original-medicare",
    systemId: "inland-imaging",
    carrier: "Original Medicare",
    status: "listed",
    productScope: "Traditional Medicare in Washington",
    detail:
      "Inland Imaging lists Washington among the states where it participates in Traditional Medicare. Confirm the exact service, location, and billing entity before care.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-aetna",
    systemId: "inland-imaging",
    carrier: "Aetna",
    status: "listed",
    productScope: "Aetna Medicare Advantage",
    detail:
      "Inland Imaging lists Aetna Medicare Advantage under its LLC/Integra professional-services contracts. Confirm the exact plan and imaging location.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-asuris-regence",
    systemId: "inland-imaging",
    carrier: "Asuris Northwest Health / Regence",
    status: "listed",
    productScope: "Asuris/Regence Medicare Advantage",
    detail:
      "Inland Imaging lists Asuris/Regence Medicare Advantage. Confirm the member's exact Asuris or Regence product and the imaging location.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-chpw",
    systemId: "inland-imaging",
    carrier: "Community Health Plan of Washington",
    status: "listed",
    productScope: "CHPW Medicare Advantage",
    detail:
      "Inland Imaging names Medicare Advantage under Community Health Plan of Washington. Verify the exact CHPW plan, service and imaging location.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-humana",
    systemId: "inland-imaging",
    carrier: "Humana",
    status: "limited",
    productScope: "Humana Medicare",
    detail:
      "Inland Imaging lists Humana Medicare but does not specify HMO, PPO, special-needs, individual, or group-retiree products. Confirm the complete plan name.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-kaiser",
    systemId: "inland-imaging",
    carrier: "Kaiser",
    status: "listed",
    productScope: "Kaiser Medicare Advantage",
    detail:
      "Inland Imaging lists Kaiser Medicare Advantage. Confirm Spokane service-area eligibility, the exact plan, and the imaging provider.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-molina",
    systemId: "inland-imaging",
    carrier: "Molina Healthcare",
    status: "limited",
    productScope: "Molina Medicare / Special Needs",
    detail:
      "Inland Imaging lists Molina Medicare/Special Needs. Confirm the exact Molina plan, service, location, and billing entity.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-pacificsource",
    systemId: "inland-imaging",
    carrier: "PacificSource",
    status: "listed",
    productScope: "PacificSource Medicare Advantage",
    detail:
      "Inland Imaging lists PacificSource Medicare Advantage. County availability and exact provider participation still need confirmation.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-premera",
    systemId: "inland-imaging",
    carrier: "Premera Blue Cross",
    status: "listed",
    productScope: "Premera Medicare Advantage",
    detail:
      "Inland Imaging lists Premera Medicare Advantage under its LLC/Integra professional-services contracts. Verify the complete plan name and imaging location.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-uhc",
    systemId: "inland-imaging",
    carrier: "UnitedHealthcare",
    status: "listed",
    productScope: "UnitedHealthcare Medicare Advantage",
    detail:
      "Inland Imaging lists UnitedHealthcare Medicare Advantage. Confirm the exact HMO, PPO, or special-needs product and imaging provider.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-healthnet",
    systemId: "inland-imaging",
    carrier: "Health Net",
    status: "not-listed",
    productScope: "Medicare Advantage",
    detail:
      "Inland Imaging names TriWest Healthcare Alliance under Healthnet. The list does not identify a Health Net Medicare Advantage product. Check your plan directly.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-amerigroup",
    systemId: "inland-imaging",
    carrier: "Wellpoint (listed as Amerigroup)",
    status: "pending",
    productScope: "Amerigroup Medicare Advantage — pending",
    detail:
      "Inland Imaging marks Amerigroup Medicare Advantage as pending. Do not treat it as in network unless Inland Imaging and the plan confirm the current contract.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-wellcare",
    systemId: "inland-imaging",
    carrier: "Wellcare",
    status: "limited",
    productScope: "Product type not specified",
    detail:
      "Inland Imaging lists Wellcare but does not identify a Medicare or Medicare Advantage product on the contracted-payer page. Verify the exact Wellcare plan before service.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-scan",
    systemId: "inland-imaging",
    carrier: "SCAN Health Plan",
    status: "not-in-network",
    productScope: "SCAN Health",
    detail: inlandImagingScanAnswer,
    sourceIds: ["inland-imaging-contracted-payers"],
  },
  {
    id: "inland-imaging-providence-plan",
    systemId: "inland-imaging",
    carrier: "Providence Medicare Advantage",
    status: "not-listed",
    productScope: "Medicare Advantage",
    detail:
      "Providence Medicare Advantage was not named on Inland Imaging's contracted-payer page. Inland Imaging's relationship with Providence does not establish health-plan participation, so verify directly.",
    sourceIds: ["inland-imaging-contracted-payers"],
  },
] as const;

const providerSystemById = new Map(
  providerSystems.map((system) => [system.id, system]),
);
const providerNetworkSourceById = new Map(
  providerNetworkSources.map((source) => [source.id, source]),
);

export function getProviderSystem(id: string): ProviderSystem | undefined {
  return providerSystemById.get(id);
}

export function getProviderNetworkSource(
  id: string,
): ProviderNetworkSource | undefined {
  return providerNetworkSourceById.get(id);
}

export function getProviderNetworkEntriesForSystem(
  systemId: string,
): readonly ProviderNetworkEntry[] {
  return providerNetworkEntries.filter((entry) => entry.systemId === systemId);
}

export function getProviderNetworkMonitoringPaths(): readonly `/${string}`[] {
  return [
    PROVIDER_NETWORK_GUIDE_PATH,
    ...providerSystems.flatMap((system) =>
      system.detailPath ? [system.detailPath] : [],
    ),
  ];
}

export function getProviderNetworkStatusLabel(
  status: ProviderNetworkStatus,
): string {
  switch (status) {
    case "listed":
      return "Listed by provider";
    case "limited":
      return "Listed products — see details below";
    case "discontinued":
      return "Unavailable for 2027";
    case "pending":
      return "Pending — verify before service";
    case "not-listed":
      return "Not listed";
    case "not-in-network":
      return "Not in network for listed product";
  }
}
