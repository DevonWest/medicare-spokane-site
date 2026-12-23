import { knowledgeCmsRouteParityManifest } from "./knowledgeCmsRouteParity";
import { getMarketUpdateMonitoringPaths } from "./marketUpdates";
import { getProviderNetworkMonitoringPaths } from "./providerNetworks";

/**
 * Public pages that need recurring technical checks and exact Google index
 * evidence, including service pages awaiting indexing after the September audit.
 */
export const publicMonitoringPaths = [
  ...new Set([
    ...getMarketUpdateMonitoringPaths(),
    ...getProviderNetworkMonitoringPaths(),
    ...knowledgeCmsRouteParityManifest.map(({ path }) => path),
    "/",
    "/resources",
    "/medigap-premium-increase-spokane",
    "/doctor-leaving-medicare-advantage-network-spokane",
    "/contact",
    "/2027-medicare-costs",
    "/medicare-spokane",
    "/medicare-stevens-county",
    "/medicare-spokane-valley",
    "/medicare-deer-park",
    "/medicare-mead",
    "/supplemental-insurance",
    "/medicare-airway-heights",
  ]),
] as readonly `/${string}`[];
