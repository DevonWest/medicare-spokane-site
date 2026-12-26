import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ImagingPage from "../app/inland-imaging-medicare-plans-spokane/page";
import NetworkPage from "../app/spokane-medicare-provider-networks/page";
import ProvidencePage, { metadata as providenceMetadata } from "../app/providence-medicare-advantage-plans-spokane/page";
import sitemap from "../app/sitemap";
import {
  evergreenPlanSource,
  INLAND_IMAGING_CHECKED_AT,
  inlandImagingScanAnswer,
  providerNetworkLastModified,
  PROVIDER_NETWORK_CHECKED_AT,
  PROVIDENCE_AETNA_CHECKED_AT,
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
    if (source.id.startsWith("inland-imaging-")) {
      assert.equal(source.checkedAt, INLAND_IMAGING_CHECKED_AT);
      continue;
    }
    if (source.id === "aetna-provider-directory") {
      assert.equal(source.checkedAt, PROVIDENCE_AETNA_CHECKED_AT);
      continue;
    }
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
  assert.equal(inlandImagingScan?.status, "not-in-network");
  assert.equal(inlandImagingScan?.detail, inlandImagingScanAnswer);
});

test("Inland Imaging directory, FAQ, and sitemap match the reviewed payer list", () => {
  const entries = new Map(providerNetworkEntries.map((entry) => [entry.id, entry]));
  assert.equal(INLAND_IMAGING_CHECKED_AT, "2026-12-22");
  assert.equal(entries.get("inland-imaging-healthnet")?.status, "not-listed");
  assert.equal(entries.get("inland-imaging-chpw")?.productScope, "CHPW Medicare Advantage");
  assert.match(inlandImagingScanAnswer, /SCAN Health under “Plans not in network/);
  const detail = renderToStaticMarkup(createElement(ImagingPage));
  assert.match(detail, /December 22, 2026/);
  assert.match(detail, /does not specify a plan year/);
  assert.ok(detail.includes('"name":"Does Inland Imaging accept SCAN Medicare Advantage?","acceptedAnswer":{"@type":"Answer","text":"' + inlandImagingScanAnswer + '"'));
  for (const html of [detail, renderToStaticMarkup(createElement(NetworkPage))]) {
    const visible = html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, "");
    assert.ok(visible.includes(inlandImagingScanAnswer));
    assert.doesNotMatch(html, /SCAN was not included|SCAN and Providence Medicare Advantage were not listed|Asuris\/Regence, and Health Net Medicare Advantage/);
  }
  const dates = new Map(sitemap().map((entry) => [new URL(entry.url).pathname, entry.lastModified]));
  assert.equal(dates.get("/inland-imaging-medicare-plans-spokane"), INLAND_IMAGING_CHECKED_AT);
  assert.equal(dates.get(PROVIDER_NETWORK_GUIDE_PATH), providerNetworkLastModified);
  assert.ok(providerNetworkLastModified && providerNetworkLastModified >= INLAND_IMAGING_CHECKED_AT);
});

test("Spokane limits 2027 Aetna directory findings to the hospitals and plans checked", () => {
  const entry = providerNetworkEntries.find((item) => item.id === "providence-aetna");
  assert.equal(entry?.status, "limited");
  assert.match(entry.productScope, /HMO and PPO/);
  assert.deepEqual(entry.sourceIds, ["providence-washington-medicare", "aetna-provider-directory"]);
  assert.equal(PROVIDENCE_AETNA_CHECKED_AT, "2026-12-26");
  const page = renderToStaticMarkup(createElement(ProvidencePage));
  for (const html of [page, renderToStaticMarkup(createElement(NetworkPage))]) {
    const visible = html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, "");
    assert.match(visible, /Sacred Heart Medical Center \(101 W 8th Ave\)/);
    assert.match(visible, /Holy Family Hospital \(5633 N Lidgerwood St\)/);
    assert.match(visible, /HMOs are Eagle \(H3748-019\) and Signature \(H3931-197\)/);
    assert.match(visible, /PPOs are Eagle \(H5521-330\), Signature \(H5521-431\) and Enhanced \(H5521-686\)/);
    assert.match(visible, /Check your doctor, clinic and service separately/);
    assert.doesNotMatch(html, /Aetna PPO plans only/);
  }
  assert.match(page, /December 26, 2026/);
  assert.match(page, /new patients with Medicare PPO plans/);
  assert.match(page, /"text":"A hospital listing alone cannot confirm your doctor’s network/);
  assert.match(providenceMetadata.description ?? "", /Aetna HMO and PPO hospital listings/);
  const dates = new Map(sitemap().map((item) => [new URL(item.url).pathname, item.lastModified]));
  assert.equal(dates.get("/providence-medicare-advantage-plans-spokane"), PROVIDENCE_AETNA_CHECKED_AT);
});

test("Spokane 2027 distinguishes plan exits from provider network changes", () => {
  const entries = new Map(providerNetworkEntries.map((entry) => [entry.id, entry]));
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
