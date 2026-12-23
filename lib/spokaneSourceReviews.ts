import "server-only";
import { htmlToDOM, type DOMNode, type Element } from "html-react-parser";
import type { KnowledgeCmsSeoOpportunity } from "./knowledgeCmsSeo";
import { marketUpdates } from "./marketUpdates";
import {
  PROVIDER_NETWORK_GUIDE_PATH,
  getProviderNetworkEntriesForSystem,
  providerNetworkSources,
  providerSystems,
} from "./providerNetworks";

// Editorial checkpoints, never eligibility determinations. A review that
// requires no public edit can be recorded without changing sitemap dates.
type ReviewPlan = {
  reviewedOn?: `${number}-${number}-${number}`;
  interval?: number;
  milestones?: ReadonlyArray<readonly [`${number}-${number}-${number}`, string]>;
};

const plans: Record<string, ReviewPlan> = {
  "/costco-scan-medicare-spokane": {
    interval: 14,
    milestones: [["2027-01-01", "verify the proposed start against Washington approval and availability"]],
  },
  "/unitedhealthcare-providence-medicare-advantage-2027-spokane": {
    milestones: [["2027-01-01", "verify Providence network changes and Washington plan exceptions"]],
  },
  "/providence-health-plan-ending-2027-washington": {
    milestones: [
      ["2026-12-31", "check Medicare Advantage coverage ending"],
      ["2027-01-31", "recheck replacement enrollment dates"],
      ["2027-03-31", "check Supplement coverage ending"],
      ["2027-06-02", "recheck the guaranteed issue window"],
    ],
  },
  "/multicare-rockwood-clinic-closures-spokane": {
    milestones: [
      ["2026-10-27", "verify Primary Care Access Clinic status"],
      ["2026-12-04", "verify dermatology status"],
      ["2026-12-31", "verify eye clinic changes"],
      ["2027-06-01", "recheck the downtown retina service exception"],
    ],
  },
  "/spokane-wildfire-medicare-help-2026": { interval: 90 },
};

const pacific = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Los_Angeles" });
const day = (date: string) => Date.parse(`${date}T00:00:00Z`) / 86_400_000;

function reminder(
  key: string, page: string, label: string, reason: string, recommendation: string,
  urgent: boolean,
): KnowledgeCmsSeoOpportunity {
  return {
    id: `source_freshness--${key}`,
    kind: "source_freshness",
    priority: urgent ? "high" : "medium",
    score: urgent ? 1_140 : 780,
    page,
    title: `Recheck ${label}`,
    reason,
    recommendation,
  };
}

export function spokaneReviewDates(
  now: Date,
  stories = marketUpdates,
  sources = providerNetworkSources,
): KnowledgeCmsSeoOpportunity[] {
  const today = day(pacific.format(now));
  const work: KnowledgeCmsSeoOpportunity[] = [];
  for (const story of stories) {
    if (day(story.publishedDate) > today) continue;
    const plan = plans[story.path] ?? {};
    const last = plan.reviewedOn && day(plan.reviewedOn) <= today && plan.reviewedOn > story.modifiedDate
      ? plan.reviewedOn : story.modifiedDate;
    const dates = plan.milestones?.filter(([date]) =>
      date > last && day(date) <= today + 14,
    ) ?? [];
    const overdue = today - day(last) >= (plan.interval ?? 30);
    if (!overdue && !dates.length) continue;
    const details = dates.map(([date, task]) => `${date} — ${task}`).join(". ");
    work.push(reminder(
      `story-${story.path.slice(1)}`, story.path, story.shortTitle,
      `Last review or revision on ${last}. ${details || "The scheduled source review is due"}.`,
      "Check the original announcements and date-sensitive wording. Record verification separately if the article needs no change.",
      dates.length > 0 || plan.interval === 14,
    ));
  }

  // Many carrier rows rely on the same list. Queue one review per system.
  for (const system of providerSystems) {
    const ids = new Set(getProviderNetworkEntriesForSystem(system.id).flatMap(row => row.sourceIds));
    const due = sources.filter(source => ids.has(source.id) && today - day(source.checkedAt) >= 30);
    if (!due.length) continue;
    work.push(reminder(
      `network-${system.id}`, system.detailPath ?? PROVIDER_NETWORK_GUIDE_PATH,
      `${system.shortName} network sources`,
      `Source checks at least 30 days old include ${due.map(source => `${source.id} (${source.checkedAt})`).join(", ")}.`,
      "Verify each source against the exact plan year and product. Check the directory, detail page and FAQ together. Change only the dates of sources actually reviewed.",
      due.some(source => today - day(source.checkedAt) >= 60),
    ));
  }
  return work;
}

// Only these literal URLs are fetched. No request, article, CMS or response
// value can supply a host or a second destination.
const checks = [
  {
    page: "/inland-imaging-medicare-plans-spokane",
    name: "Inland Imaging’s SCAN listing",
    url: "https://www.inlandimaging.com/medical-providers-and-contracted-payers/",
    expected: [/plans not in network.{0,300}\bSCAN Health\b/i],
  },
  {
    page: "/spokane-wildfire-medicare-help-2026",
    name: "the CMS Washington wildfire archive",
    url: "https://www.cms.gov/about-cms/what-we-do/emergency-response/past-emergencies/wildfires",
    expected: [/wildfires.{0,40}state of washington.{0,10}2026/i],
  },
  {
    page: "/medicare-part-d",
    name: "Medicare’s 2027 Part D deductible and spending threshold",
    url: "https://www.medicare.gov/health-drug-plans/part-d/basics/costs",
    expected: [/\$\s?700 in 2027/i, /\$\s?2,?400 in 2027/i],
  },
  {
    page: "/providence-health-plan-ending-2027-washington",
    name: "Providence’s Supplement dates",
    url: "https://www.providencehealthplan.com/medicare/medicare-supplement-plans/contact-and-forms",
    expected: [/March 31, 2027/i, /June 2, 2027/i],
  },
] as const;

// Never render, store or pass external content or error details to the copilot.
async function sourceText(response: Response): Promise<string> {
  const limit = 1_000_000;
  if (response.status !== 200 || !/^text\/html\b/i.test(response.headers.get("content-type") ?? "") ||
      Number(response.headers.get("content-length")) > limit || !response.body) {
    await response.body?.cancel();
    return "";
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let html = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > limit) {
      await reader.cancel();
      return "";
    }
    html += decoder.decode(value, { stream: true });
  }
  const parts: string[] = [];
  const pending: Array<DOMNode | Element["children"][number]> = htmlToDOM(html + decoder.decode()).reverse();
  while (pending.length) {
    const node = pending.pop()!;
    if (node.type === "text") parts.push(node.data);
    if (node.type === "tag" && !["head", "noscript", "template"].includes(node.name)) {
      for (let i = node.children.length - 1; i >= 0; i--) pending.push(node.children[i]);
    }
  }
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export async function checkSpokaneSources(fetcher: typeof fetch = fetch) {
  const results = await Promise.all(checks.map(async check => {
    let text = "";
    try {
      const response = await fetcher(check.url, {
        cache: "no-store",
        credentials: "omit",
        redirect: "error",
        headers: { accept: "text/html", "user-agent": "MedicareInSpokane-SourceReview/1.0" },
        signal: AbortSignal.timeout(5_000),
      });
      text = await sourceText(response);
      if (/access denied|verify you are human|just a moment\.\.\./i.test(text)) text = "";
    } catch {
      // A timeout or inaccessible source does not invalidate the local scan.
    }
    if (text && check.expected.every(pattern => pattern.test(text))) return undefined;
    return reminder(
      `evidence-${check.page.slice(1)}`, check.page, check.name,
      text ? "An expected detail was missing in the source HTML. The wording or layout may have changed."
        : "The automated check could not read the source.",
      `Open ${check.url} and confirm the underlying facts manually before editing related pages.`,
      Boolean(text),
    );
  }));
  return results.filter(result => result !== undefined);
}
