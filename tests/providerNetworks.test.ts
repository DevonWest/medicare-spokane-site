import assert from "node:assert/strict";
import test from "node:test";
import sitemap from "../app/sitemap";
import {
  evergreenPlanSource,
  PROVIDER_NETWORK_CHECKED_AT,
  PROVIDENCE_CHECKED_AT,
  PROVIDER_NETWORK_GUIDE_PATH,
  getProviderNetworkStatusLabel,
  getProviderNetworkMonitoringPaths,
  getProviderNetworkSource,
  getProviderSystem,
  providerNetworkEntries,
  providerNetworkSources,
  providerSystems,
} from "../lib/providerNetworks";
import { siteConfig } from "../lib/site";
import { publicMonitoringPaths } from "../lib/publicMonitoringPaths";

test("provider network registry preserves unique source-backed entries", () => {
  assert.equal(
    new Set(providerNetworkEntries.map((entry) => entry.id)).size,
    providerNetworkEntries.length,
  );
  assert.equal(
    new Set(providerNetworkSources.map((source) => source.id)).size,
    providerNetworkSources.length,
  );

  for (const entry of providerNetworkEntries) {
    assert.ok(getProviderSystem(entry.systemId), `${entry.id} has a known health system`);
    assert.ok(entry.sourceIds.length > 0, `${entry.id} has at least one source`);
    for (const sourceId of entry.sourceIds) {
      assert.ok(getProviderNetworkSource(sourceId), `${entry.id} source ${sourceId} exists`);
    }
  }
});

test("provider network sources use current HTTPS evidence", () => {
  const providenceSources = new Set(providerNetworkEntries
    .filter((entry) => entry.systemId === "providence-spokane")
    .flatMap((entry) => entry.sourceIds));
  for (const source of providerNetworkSources) {
    assert.match(source.url, /^https:\/\//);
    if (source.id === evergreenPlanSource.id) {
      assert.equal(source.checkedAt, "2026-12-07");
      continue;
    }
    assert.equal(source.checkedAt, providenceSources.has(source.id) ? PROVIDENCE_CHECKED_AT : PROVIDER_NETWORK_CHECKED_AT);
  }
});

test("high-intent Spokane network answers retain product-level wording", () => {
  const multicareHumana = providerNetworkEntries.find(
    (entry) => entry.id === "multicare-humana",
  );
  const multicareMolina = providerNetworkEntries.find(
    (entry) => entry.id === "multicare-molina-dsnp",
  );
  const providenceScan = providerNetworkEntries.find(
    (entry) => entry.id === "providence-scan",
  );
  const chasScan = providerNetworkEntries.find((entry) => entry.id === "chas-scan");
  const inlandImagingHumana = providerNetworkEntries.find(
    (entry) => entry.id === "inland-imaging-humana",
  );
  const inlandImagingAmerigroup = providerNetworkEntries.find(
    (entry) => entry.id === "inland-imaging-amerigroup",
  );
  const inlandImagingScan = providerNetworkEntries.find(
    (entry) => entry.id === "inland-imaging-scan",
  );

  assert.equal(multicareHumana?.status, "limited");
  assert.match(multicareHumana?.productScope ?? "", /group-retiree/i);
  assert.equal(multicareMolina?.status, "not-in-network");
  assert.match(multicareMolina?.productScope ?? "", /D-SNP/);
  assert.equal(providenceScan?.status, "not-listed");
  assert.equal(chasScan?.status, "not-in-network");
  assert.equal(inlandImagingHumana?.status, "limited");
  assert.equal(inlandImagingHumana?.productScope, "Humana Medicare");
  assert.equal(inlandImagingAmerigroup?.status, "pending");
  assert.match(inlandImagingAmerigroup?.productScope ?? "", /pending/i);
  assert.equal(inlandImagingScan?.status, "not-listed");
});

test("Spokane 2027 distinguishes plan exits from provider network changes", () => {
  const entries = new Map(providerNetworkEntries.map((entry) => [entry.id, entry]));
  assert.equal(entries.get("providence-aetna")?.productScope, "PPO only");
  assert.equal(entries.get("providence-uhc")?.status, "limited");
  assert.match(entries.get("providence-uhc")?.productScope ?? "", /except UHC D-SNP/);
  assert.equal(entries.get("providence-providence-plan")?.status, "discontinued");
  assert.match(entries.get("providence-providence-plan")?.productScope ?? "", /December 31, 2026/);
  assert.equal(entries.get("providence-asuris")?.status, "discontinued");
  assert.match(entries.get("providence-asuris")?.productScope ?? "", /December 31, 2025/);
});

test("product-specific provider listings use positive detail-forward wording", () => {
  assert.equal(
    getProviderNetworkStatusLabel("limited"),
    "Listed products — see details below",
  );
  assert.equal(
    getProviderNetworkStatusLabel("pending"),
    "Pending — verify before service",
  );
});

test("network hub and system guides are discoverable in the sitemap", () => {
  const sitemapUrls = new Set(sitemap().map((entry) => entry.url));
  const paths = [
    PROVIDER_NETWORK_GUIDE_PATH,
    ...providerSystems.flatMap((system) =>
      system.detailPath ? [system.detailPath] : [],
    ),
  ];

  for (const path of paths) {
    assert.ok(sitemapUrls.has(`${siteConfig.url}${path}`), `${path} should be in the sitemap`);
  }
});

test("CMS technical and Search Console scans monitor every network guide", () => {
  const monitoringPaths = getProviderNetworkMonitoringPaths();

  assert.deepEqual(monitoringPaths, [
    PROVIDER_NETWORK_GUIDE_PATH,
    "/providence-medicare-advantage-plans-spokane",
    "/multicare-medicare-advantage-plans-spokane",
    "/inland-imaging-medicare-plans-spokane",
  ]);
  for (const path of monitoringPaths) {
    assert.ok(publicMonitoringPaths.includes(path), `${path} should be monitored`);
  }
});
