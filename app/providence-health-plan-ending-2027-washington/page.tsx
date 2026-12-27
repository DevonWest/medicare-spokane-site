import ArticleHelp from "@/components/ArticleHelp";
import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import Disclaimer from "@/components/Disclaimer";
import MarketUpdateLinks from "@/components/MarketUpdateLinks";
import PageHero from "@/components/PageHero";
import UhcProvidenceUpdate from "@/components/UhcProvidenceUpdate";
import { getMarketUpdateByPath, marketUpdatesHub } from "@/lib/marketUpdates";
import { siteConfig } from "@/lib/site";

const pagePath = "/providence-health-plan-ending-2027-washington";
const pageUrl = `${siteConfig.url}${pagePath}`;
const marketUpdate = getMarketUpdateByPath(pagePath) ?? (() => {
  throw new Error(`Missing market update registry entry for ${pagePath}.`);
})();

const providenceStatusUrl =
  "https://www.providencehealthplan.com/about-providence/providence-news/status-update";
const providenceSupplementUrl = "https://www.providencehealthplan.com/medicare/medicare-supplement-plans/contact-and-forms";
const providenceNoticeUrl = "https://www.noticeregistry.com/oregon/notice/other-309149";
const providenceGroupUrl =
  "https://www.providencehealthplan.com/medicare/medicare-advantage-plans/group-options";
const medicareEnrollmentUrl = "https://www.medicare.gov/health-drug-plans/open-enrollment";
const washingtonOicUrl =
  "https://www.insurance.wa.gov/about-us/news/2026/thirteen-health-insurers-request-average-224-rate-increase-2027-individual-market";
const washingtonHealthplanfinderUrl =
  "https://www.wahealthplanfinder.org/us/en/health-coverage/new/federal-changes-and-updates.html";

export const metadata: Metadata = {
  title: "Providence Health Plan 2027 Changes in Washington",
  description:
    "Providence Medicare Advantage ends December 31, 2026. See Spokane members’ enrollment options after December 7 and the separate Medicare Supplement deadline.",
  alternates: { canonical: pageUrl },
  openGraph: {
    title: marketUpdate.title,
    description: marketUpdate.summary,
    url: pageUrl,
    type: "article",
    publishedTime: `${marketUpdate.publishedDate}T09:00:00-07:00`,
    modifiedTime: marketUpdate.modifiedDate,
  },
};

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "NewsArticle",
  "@id": `${pageUrl}#article`,
  headline: marketUpdate.title,
  description:
    "What Providence Health Plan's 2027 transition means for individual, family, employer group, Medicare Advantage, and Medicare Supplement members in Washington.",
  datePublished: marketUpdate.publishedDate,
  dateModified: marketUpdate.modifiedDate,
  mainEntityOfPage: pageUrl,
  author: {
    "@type": "Organization",
    name: siteConfig.legalName,
    url: siteConfig.url,
  },
  publisher: {
    "@type": "InsuranceAgency",
    "@id": `${siteConfig.url}#organization`,
    name: siteConfig.legalName,
    url: siteConfig.url,
    logo: {
      "@type": "ImageObject",
      url: `${siteConfig.url}/brand/logo-horizontal.png`,
    },
  },
  about: [
    { "@type": "Organization", name: "Providence Health Plan" },
    { "@type": "State", name: "Washington" },
    { "@type": "City", name: "Spokane, Washington" },
    { "@type": "Thing", name: "Individual and family health insurance" },
    { "@type": "Thing", name: "Medicare Advantage" },
    { "@type": "Thing", name: "Medicare Supplement" },
  ],
  spatialCoverage: [
    { "@type": "State", name: "Washington" },
    { "@type": "AdministrativeArea", name: "Eastern Washington" },
    { "@type": "City", name: "Spokane" },
  ],
  citation: [
    {
      "@type": "CreativeWork",
      name: "Providence Health Plan producer communication received September 9, 2026",
      publisher: { "@type": "Organization", name: "Providence Health Plan" },
    },
    providenceStatusUrl,
    providenceSupplementUrl,
    providenceNoticeUrl,
    providenceGroupUrl,
    washingtonOicUrl,
    washingtonHealthplanfinderUrl,
    medicareEnrollmentUrl,
  ],
};

const confirmedChanges = [
  "Providence confirms CMS approved withdrawal of its 2027 Medicare Advantage bid. Medicare Advantage operations will end after 2026, and current member coverage remains in effect through December 31, 2026.",
  "Providence Health Assurance says its Medicare Supplement policies will end March 31, 2027. Members should check their individual letters for replacement rights and dates.",
  "Individual and family policies will be discontinued effective January 1, 2027.",
  "Washington's insurance regulator confirms Providence Health Plan will not offer individual coverage in the state for 2027.",
  "Providence says small-group plans will end at the end of 2026, with advance notice to employer group sponsors.",
];

const pendingDetails = [
  "Providence will provide additional transition information, timelines, and resources. Members should keep their official notices for instructions that apply to their coverage.",
  "Some large-group or employer arrangements may continue into 2027, so employees should rely on information from their employer.",
  "Check each 2027 plan’s provider directory, drug list and costs for your county. Confirm your doctor’s office address and your pharmacy before enrolling.",
];

export default function ProvidenceHealthPlanEnding2027WashingtonPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c"),
        }}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "Resources", path: "/resources" },
          { name: "2027 Coverage Updates", path: marketUpdatesHub.path },
          { name: "Providence Health Plan 2027 Changes in Washington" },
        ]}
      />

      <PageHero
        title="Providence Health Plan 2027 Changes in Washington: What Spokane Members Should Know"
        subtitle="Providence Medicare Advantage ends December 31, 2026. Providence Medicare Supplement coverage continues through March 31, 2027. Find the next step for the coverage on your card."
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/resources", label: "Resources" },
          { href: marketUpdatesHub.path, label: "2027 Coverage Updates" },
          { label: "Providence Health Plan" },
        ]}
      />

      <article>
        <section className="bg-white px-4 py-12">
          <div className="mx-auto max-w-4xl">
            <p className="text-sm text-gray-500">
              Published{" "}
              <time dateTime={marketUpdate.publishedDate}>{marketUpdate.publishedLabel}</time> · Last
              updated{" "}
              <time dateTime={marketUpdate.modifiedDate}>{marketUpdate.modifiedLabel}</time>
            </p>

            <section id="medicare-advantage-deadlines" className="mt-7 rounded-2xl border border-blue-200 bg-blue-50 p-6 text-slate-900">
              <h2 className="text-2xl font-bold">What should I do if my Providence Medicare Advantage plan is ending?</h2>
              <p className="mt-3 leading-relaxed">
                Start with your letter and insurance card. If Providence Health Assurance issued
                your Medicare Advantage plan, coverage ends December 31, 2026. If your card names
                another insurer and you see a Providence doctor, use our{" "}
                <Link href="/providence-medicare-advantage-plans-spokane" className="font-semibold text-blue-700 underline">
                  guide to Medicare plans accepted by Providence in Spokane
                </Link>.
              </p>
              <h3 className="mt-5 text-xl font-semibold">Choosing a replacement after December 7</h3>
              <p className="mt-2 leading-relaxed">
                Providence’s market-exit notice gives affected Medicare Advantage members a
                special enrollment period from November 1, 2026, through January 31, 2027.
                To start a new plan January 1, submit your request by December 31 and confirm
                the effective date with the new plan. A January enrollment generally starts
                February 1. If you missed the deadline in your notice, call 1-800-MEDICARE
                to ask whether another enrollment right applies. Use{" "}
                <a href="https://www.medicare.gov/plan-compare/" className="font-semibold text-blue-700 underline">Medicare Plan Compare</a>{" "}
                to check replacement plans against your ZIP code, doctors, prescriptions and pharmacy.
              </p>
              <p className="mt-3 leading-relaxed">
                If your individual plan ends before you join a replacement Medicare Advantage
                plan, you return to Original Medicare on January 1. Check your prescription
                coverage separately. You may need a Part D plan. If you get retiree coverage
                through an employer or union, ask the benefits administrator about a replacement
                plan, deadlines and any subsidy before making an individual election.
              </p>
            </section>
            <section id="medicare-supplement-deadlines" className="mt-6 rounded-2xl border border-blue-200 p-6 text-slate-900">
              <h2 className="text-2xl font-bold">When should I replace my Providence Medicare Supplement?</h2>
              <p className="mt-3 leading-relaxed">
                Your Providence policy ends March 31, 2027. To keep Supplement coverage without a gap,
                ask the new insurer to confirm an <strong>April 1, 2027</strong> start date in writing.
                Your Original Medicare continues while you remain enrolled, and an existing standalone Part D plan continues separately.
              </p>
              <p className="mt-3 leading-relaxed">
                Keep your termination letter. Providence gives <strong>June 2, 2027</strong> as the last day
                to use your guaranteed-issue right to enroll in a policy with the same or fewer benefits.
                That protection lets you enroll without health underwriting. Waiting until June can leave you
                paying Medicare cost sharing yourself after March 31.{" "}
                <a href={providenceSupplementUrl} className="font-semibold text-blue-700 underline">Read Providence’s replacement instructions.</a>
              </p>
            </section>
            <ArticleHelp topic="providence" compact earlyReview />
            <UhcProvidenceUpdate />

            <div className="mt-10 max-w-3xl space-y-5 text-lg leading-relaxed text-gray-700">
              <h2 className="text-3xl font-bold text-gray-900">What Providence announced</h2>
              <p>
                In a producer communication received September 9, 2026, Providence confirmed that
                the Centers for Medicare &amp; Medicaid Services (CMS) approved withdrawal of its
                2027 Medicare Advantage bid. Providence said it could not reach a sale agreement
                with another carrier and will cease Medicare Advantage operations at the end of
                2026. Current members retain coverage through December 31, 2026.
              </p>
              <p>
                Providence later updated its guidance for people with a Providence Medicare
                Supplement (Medigap) policy. Its October announcement says all of those policies
                will end March 31, 2027. Keep your notice and check the dates for obtaining
                replacement coverage before canceling your current policy.
              </p>
              <p>
                Providence Health Plan announced that it will transition out of most health
                insurance lines beginning in 2027. The company&apos;s August 20 update says individual and
                family policies will be discontinued effective January 1, 2027, and will not be
                offered in 2027 or later.
              </p>
              <p>
                The Washington Office of the Insurance Commissioner separately reported that
                Providence Health Plan, which had 254 individual-market enrollees in Washington,
                will not offer individual coverage in the state for 2027. That makes this a
                confirmed Washington change with direct relevance for any Spokane-area member who
                is currently covered by Providence.
              </p>
              <p>
                Providence also says small-group plans will end at the end of 2026. Large-group,
                self-funded, Medicare Advantage, and Medicare Supplement arrangements have
                different transition details and should not be described as one blanket
                cancellation.
              </p>
            </div>

          </div>
        </section>

        <section className="border-y border-slate-100 bg-slate-50 px-4 py-14">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-white p-7">
              <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
                Confirmed
              </p>
              <h2 className="mt-2 text-2xl font-bold text-gray-900">What is ending or changing</h2>
              <ul className="mt-5 space-y-4">
                {confirmedChanges.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed text-gray-700">
                    <span className="font-bold text-emerald-700" aria-hidden="true">
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-white p-7">
              <p className="text-sm font-semibold uppercase tracking-wider text-amber-700">
                Still pending or plan-specific
              </p>
              <h2 className="mt-2 text-2xl font-bold text-gray-900">What remains uncertain</h2>
              <ul className="mt-5 space-y-4">
                {pendingDetails.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed text-gray-700">
                    <span className="font-bold text-amber-700" aria-hidden="true">
                      ?
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-14">
          <div className="mx-auto max-w-4xl space-y-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                What this means for Spokane and Eastern Washington
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-gray-700">
                Providence is both a health system and the name of an insurance company. This
                announcement concerns Providence Health Plan&apos;s insurance business. It does not, by
                itself, say that Providence Sacred Heart Medical Center, Holy Family Hospital, or
                other Providence providers are closing.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-gray-700">
                If you select different coverage for 2027, check the new plan&apos;s network rather
                than assuming a Providence doctor or facility will be in network. Also compare your
                prescriptions, pharmacies, premium, deductible, copays, and maximum out-of-pocket
                cost before enrolling.
              </p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-gray-900">What members should do next</h2>
              <ol className="mt-5 space-y-5 text-lg leading-relaxed text-gray-700">
                <li>
                  <strong className="text-gray-900">1. Identify your coverage type.</strong> An
                  individual or family plan, small-employer plan, large-employer plan, Medicare
                  Advantage plan, and Medicare Supplement policy do not follow the same transition
                  rules.
                </li>
                <li>
                  <strong className="text-gray-900">2. Keep every Providence notice.</strong> Your
                  written notice and employer communication will provide the terms that apply to
                  your specific policy.
                </li>
                <li>
                  <strong className="text-gray-900">3. Prepare a comparison list.</strong> Write
                  down your doctors, facilities, prescriptions, pharmacies, and expected medical
                  needs before reviewing replacement coverage.
                </li>
                <li>
                  <strong className="text-gray-900">4. Use the correct enrollment window.</strong>{" "}
                  Medicare Annual Enrollment runs October 15 through December 7, 2026, for
                  coverage starting January 1, 2027. Follow your plan&apos;s notices for any additional
                  enrollment rights and deadlines. Washington&apos;s 2027 individual-market open
                  enrollment runs from November 1, 2026,
                  through January 15, 2027. Enrollment must be completed by December 31 for January
                  1 coverage.
                </li>
                <li>
                  <strong className="text-gray-900">5. Do not cancel 2026 coverage early.</strong>{" "}
                  Providence says current coverage continues through 2026; changing or canceling
                  it prematurely could create an avoidable gap.
                </li>
              </ol>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6">
                <h2 className="text-xl font-bold text-gray-900">Individual or family coverage</h2>
                <p className="mt-3 leading-relaxed text-gray-700">
                  Review our Spokane guide for comparing networks, prescriptions, costs, and
                  financial-help eligibility for the 2027 enrollment period.
                </p>
                <Link
                  href="/individual-family-health-insurance-spokane"
                  className="mt-4 inline-block font-semibold text-blue-700 hover:underline"
                >
                  Individual and family health insurance help →
                </Link>
              </div>
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6">
                <h2 className="text-xl font-bold text-gray-900">Medicare coverage</h2>
                <p className="mt-3 leading-relaxed text-gray-700">
                  Use the guide below to check which Spokane doctors and hospitals appear
                  in the network for the plan you are considering. For a Providence Medicare
                  Supplement policy, ask about replacement Medigap coverage starting April 1, 2027.
                </p>
                <Link
                  href="/providence-medicare-advantage-plans-spokane"
                  className="mt-4 block font-semibold text-blue-700 hover:underline"
                >
                  Providence Medicare Advantage network guide →
                </Link>
                <Link
                  href="/medicare-plan-review-spokane"
                  className="mt-3 inline-block font-semibold text-blue-700 hover:underline"
                >
                  Prepare for a Medicare plan review →
                </Link>
              </div>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-gray-900">Common questions</h2>
              <div className="mt-6 space-y-5">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Is Providence Health Plan completely shutting down in Washington?
                  </h3>
                  <p className="mt-2 leading-relaxed text-gray-700">
                    Providence is leaving most insurance lines, but the timing and outcome differ
                    by coverage type. Individual and family coverage is confirmed to end after
                    2026, as is Medicare Advantage. Medicare Supplement coverage ends March 31,
                    2027. Some employer arrangements have separate terms.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Are Providence Medicare Advantage plans ending in 2027?
                  </h3>
                  <p className="mt-2 leading-relaxed text-gray-700">
                    Yes. Providence&apos;s producer communication received September 9, 2026,
                    confirms CMS approval of its withdrawal. Providence Medicare Advantage will
                    cease operations at the end of 2026 and will not be offered in 2027. Current
                    member coverage remains in effect through December 31, 2026.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Are existing Providence Medicare Supplement policies ending too?
                  </h3>
                  <p className="mt-2 leading-relaxed text-gray-700">
                    Yes. Providence says coverage under its Medicare Supplement policies ends
                    March 31, 2027. See the <a href="#medicare-supplement-deadlines" className="font-semibold text-blue-700 underline">replacement dates for Supplement members</a> and keep your individual notice.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Does the announcement mean Providence hospitals are closing?
                  </h3>
                  <p className="mt-2 leading-relaxed text-gray-700">
                    No. The announcement concerns Providence Health Plan&apos;s insurance lines. It is
                    separate from the operation of Providence hospitals, clinics, and medical
                    practices.
                  </p>
                </div>
              </div>
            </div>

            <ArticleHelp topic="providence" />

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h2 className="text-xl font-bold text-gray-900">Sources reviewed</h2>
              <ul className="mt-4 space-y-3 text-gray-700">
                <li>
                  <strong>Providence Health Plan producer communication received September 9, 2026</strong>
                  {" "}confirmed CMS approval of the Medicare Advantage withdrawal and the
                  December 31 end date. Providence later announced the separate Medicare Supplement end date.
                </li>
                <li>
                  <a
                    href={providenceStatusUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    Providence Health Plan&apos;s official coverage transition update
                  </a>{" "}
                  for the Medicare Advantage end date and the October update on Medicare Supplement policies.
                </li>
                <li>
                  <a href={providenceNoticeUrl} className="font-semibold text-blue-700 hover:underline">
                    Providence’s market-exit notice published November 4
                  </a>{" "}
                  names the special enrollment dates for affected Medicare Advantage members.{" "}
                  <a href={providenceGroupUrl} className="font-semibold text-blue-700 hover:underline">
                    Providence’s retiree coverage guidance
                  </a>{" "}
                  explains how the month of enrollment affects the start date.
                </li>
                <li>
                  <a
                    href={medicareEnrollmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    Medicare.gov Open Enrollment
                  </a>{" "}
                  for the October 15 through December 7 enrollment period and January 1 effective date.
                </li>
                <li>
                  <a
                    href={washingtonOicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    Washington Office of the Insurance Commissioner&apos;s 2027 individual-market
                    announcement
                  </a>{" "}
                  for Providence&apos;s confirmed Washington exit and statewide enrollment context.
                </li>
                <li>
                  <a
                    href={washingtonHealthplanfinderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    Washington Healthplanfinder&apos;s 2027 enrollment dates
                  </a>{" "}
                  for the November 1, 2026, through January 15, 2027, enrollment window.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6 text-blue-950">
              <p className="font-semibold">Independent local reporting</p>
              <p className="mt-2 leading-relaxed">
                {siteConfig.legalName} is not affiliated with Providence Health Plan or Providence.
                This page provides general information and does not recommend any specific health
                insurance or Medicare plan.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900">Update log</h2>
              <p className="mt-3 leading-relaxed text-gray-700">
                <time dateTime="2026-12-07">December 7, 2026</time> — Added Providence’s guaranteed-issue deadline
                and the effective date needed for continuous Medicare Supplement coverage.
              </p>
              <p className="mt-3 leading-relaxed text-gray-700">
                <time dateTime="2026-11-29">November 29, 2026</time> — Added the
                special enrollment dates in Providence’s public notice and corrected the earlier
                Medicare Supplement information after Providence announced the March 31, 2027 end date.
              </p>
              <p className="mt-3 leading-relaxed text-gray-700">
                <time dateTime="2026-09-09">September 9, 2026</time> — Updated from Providence&apos;s
                producer communication confirming CMS approval and the end of Medicare Advantage
                operations after 2026. Reported the July 1, 2026 closure of new Supplement sales.
              </p>
              <p className="mt-3 leading-relaxed text-gray-700">
                <time dateTime="2026-08-22">August 22, 2026</time> — Updated the Medicare Advantage
                section to match Providence&apos;s August 20 status page and removed earlier wording
                about a possible carrier agreement that no longer appears in the official update.
              </p>
              <p className="mt-3 leading-relaxed text-gray-700">
                <time dateTime={marketUpdate.publishedDate}>{marketUpdate.publishedLabel}</time> —
                Published with Washington individual-market changes marked confirmed and Medicare
                details marked pending.
              </p>
            </div>

            <MarketUpdateLinks currentPath={pagePath} />

            <Disclaimer />
          </div>
        </section>
      </article>
    </>
  );
}
