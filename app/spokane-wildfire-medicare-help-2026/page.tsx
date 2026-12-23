import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import Disclaimer from "@/components/Disclaimer";
import MarketUpdateLinks from "@/components/MarketUpdateLinks";
import PageHero from "@/components/PageHero";
import { getMarketUpdateByPath } from "@/lib/marketUpdates";
import { siteConfig } from "@/lib/site";

const pagePath = "/spokane-wildfire-medicare-help-2026";
const pageUrl = `${siteConfig.url}${pagePath}`;
const marketUpdate = getMarketUpdateByPath(pagePath) ?? (() => {
  throw new Error(`Missing market update registry entry for ${pagePath}.`);
})();

const cmsAlertUrl =
  "https://www.cms.gov/newsroom/news-alert/cms-announces-resources-flexibilities-assist-public-health-emergency-state-washington";
const cmsWildfireArchiveUrl =
  "https://www.cms.gov/about-cms/what-we-do/emergency-response/past-emergencies/wildfires";
const cmsEmergencyUrl =
  "https://www.cms.gov/about-cms/what-we-do/emergency-response/current-emergencies";
const medicareDisasterUrl =
  "https://www.medicare.gov/providers-services/disaster-emergency";
const medicareSpecialEnrollmentUrl =
  "https://www.medicare.gov/basics/get-started-with-medicare/get-more-coverage/joining-a-plan/special-enrollment-periods";

export const metadata: Metadata = {
  title: "Spokane Wildfire Medicare Help & Special Enrollment",
  description: marketUpdate.summary,
  keywords: [
    "Spokane wildfire Medicare help",
    "Washington wildfire Medicare special enrollment",
    "Spokane Medicare prescription emergency",
    "Medicare disaster assistance Washington",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title: marketUpdate.title,
    description: marketUpdate.summary,
    url: pageUrl,
    type: "article",
    publishedTime: `${marketUpdate.publishedDate}T10:00:00-07:00`,
    modifiedTime: marketUpdate.modifiedDate,
  },
};

const faqItems = [
  {
    question: "Can I change Medicare plans if the 2026 wildfire kept me from enrolling?",
    answer:
      "Call 1-800-MEDICARE to check your eligibility and deadline. Explain where you lived, which enrollment period you missed and how the wildfire kept you from using it. A disaster declaration alone does not give everyone a chance to change plans.",
  },
  {
    question: "Who can help if I lost prescription drugs in a wildfire?",
    answer:
      "Call the number on your drug plan card. Ask where you can fill the prescription, whether you can get an early refill and how much you will owe. Keep receipts for any expenses you paid yourself.",
  },
  {
    question: "Will Medicare replace equipment damaged by a wildfire?",
    answer:
      "If Original Medicare paid for the equipment, call 1-800-MEDICARE to ask about replacing it. If you have Medicare Advantage, ask your plan about replacement requirements and which suppliers you can use.",
  },
  {
    question: "Where can Spokane dialysis patients get emergency help?",
    answer:
      "Call your dialysis center or ESRD Network 16 at 1-800-232-3773 for help finding treatment. Call 911 in a medical emergency.",
  },
] as const;

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "NewsArticle",
  "@id": `${pageUrl}#article`,
  headline: marketUpdate.title,
  description: marketUpdate.summary,
  datePublished: marketUpdate.publishedDate,
  dateModified: marketUpdate.modifiedDate,
  mainEntityOfPage: pageUrl,
  isAccessibleForFree: true,
  articleSection: "Medicare emergency assistance",
  keywords: [
    "Spokane wildfire Medicare help",
    "Washington wildfire Medicare",
    "Medicare Special Enrollment Period",
    "Spokane County",
  ],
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
    { "@type": "Thing", name: "Medicare emergency assistance" },
    { "@type": "Thing", name: "Washington wildfires" },
    { "@type": "AdministrativeArea", name: "Spokane County, Washington" },
    { "@type": "Thing", name: "Medicare Special Enrollment Period" },
  ],
  spatialCoverage: [
    { "@type": "AdministrativeArea", name: "Spokane County" },
    { "@type": "City", name: "Spokane" },
    { "@type": "State", name: "Washington" },
  ],
  citation: [
    cmsAlertUrl,
    cmsWildfireArchiveUrl,
    cmsEmergencyUrl,
    medicareDisasterUrl,
    medicareSpecialEnrollmentUrl,
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${pageUrl}#faq`,
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function SpokaneWildfireMedicareHelpPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "Resources", path: "/resources" },
          { name: "Spokane Wildfire Medicare Help" },
        ]}
      />

      <PageHero
        title="Spokane Wildfire Medicare Help: Prescriptions, Equipment, Dialysis and Enrollment Rights"
        subtitle={marketUpdate.summary}
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/resources", label: "Resources" },
          { label: "Wildfire Medicare Help" },
        ]}
      />

      <article>
        <section className="bg-white px-4 py-12">
          <div className="mx-auto max-w-4xl">
            <p className="text-sm text-gray-500">
              Published <time dateTime={marketUpdate.publishedDate}>{marketUpdate.publishedLabel}</time>{" "}
              · Last updated{" "}
              <time dateTime={marketUpdate.modifiedDate}>{marketUpdate.modifiedLabel}</time>
            </p>

            <div className="mt-7 rounded-2xl border border-blue-200 bg-blue-50 p-6 text-blue-950">
              <h2 className="text-xl font-bold">What the August 2026 declaration covered</h2>
              <p className="mt-3 leading-relaxed">
                Federal officials declared a public health emergency on August 7, effective
                August 1, 2026. The announcement included the Fairview, Autumn Lane and Old Trails
                fires near Spokane County. The Centers for Medicare &amp; Medicaid Services (CMS) now
                lists the Washington wildfires among its{" "}
                <a href={cmsWildfireArchiveUrl} className="font-semibold text-blue-700 underline">
                  past emergencies
                </a>.
              </p>
              <p className="mt-3 leading-relaxed">
                Call your plan before relying on a temporary exception. If the fire kept you
                from meeting an enrollment deadline, ask Medicare to check your dates. The
                emergency’s status alone cannot tell you whether you still qualify.
              </p>
            </div>

            <div className="mt-10 max-w-3xl space-y-5 text-lg leading-relaxed text-gray-700">
              <h2 className="text-3xl font-bold text-gray-900">
                Who can help with Medicare after a wildfire?
              </h2>
              <p>
                Medicare and CMS have emergency rules intended to keep care available when people
                are displaced, pharmacies are inaccessible, equipment is damaged or normal health
                care operations are interrupted. The help that applies depends on your coverage and
                circumstances.
              </p>
              <p>
                For individual assistance, call{" "}
                <a href="tel:+18006334227" className="font-semibold text-blue-700 hover:underline">
                  1-800-MEDICARE (1-800-633-4227)
                </a>
                . TTY users can call 1-877-486-2048. If you are in immediate danger or have a
                medical emergency, call 911.
              </p>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-100 bg-slate-50 px-4 py-14">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold text-gray-900">Where to start if a wildfire interrupted your care</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-blue-200 bg-white p-7">
                <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
                  Prescriptions
                </p>
                <h3 className="mt-2 text-2xl font-bold text-gray-900">
                  Part D access when your usual pharmacy is unavailable
                </h3>
                <p className="mt-4 leading-relaxed text-gray-700">
                  During the emergency, CMS told Part D plans to help displaced members get
                  covered drugs when they could not reach a network pharmacy. It also addressed
                  refill-too-soon limits for lost medication. For a refill today, call your
                  drug plan to find a pharmacy and check what you will pay.
                </p>
              </article>

              <article className="rounded-2xl border border-blue-200 bg-white p-7">
                <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
                  Medical equipment
                </p>
                <h3 className="mt-2 text-2xl font-bold text-gray-900">
                  Replacement of lost or damaged Medicare equipment
                </h3>
                <p className="mt-4 leading-relaxed text-gray-700">
                  If you lost a walker, wheelchair or other equipment that Original Medicare
                  paid for, call 1-800-MEDICARE to ask about replacement. If you have Medicare
                  Advantage, contact your plan before ordering equipment.
                </p>
              </article>

              <article className="rounded-2xl border border-blue-200 bg-white p-7">
                <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
                  Dialysis
                </p>
                <h3 className="mt-2 text-2xl font-bold text-gray-900">
                  Finding a dialysis center in Spokane County
                </h3>
                <p className="mt-4 leading-relaxed text-gray-700">
                  If your usual center is unavailable, ask your care team for another location.
                  CMS lists the ESRD Network 16 hotline for Washington at{" "}
                  <a href="tel:+18002323773" className="font-semibold text-blue-700 hover:underline">
                    1-800-232-3773
                  </a>.
                </p>
              </article>

              <article className="rounded-2xl border border-blue-200 bg-white p-7">
                <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
                  Enrollment
                </p>
                <h3 className="mt-2 text-2xl font-bold text-gray-900">
                  A disaster Special Enrollment Period may apply
                </h3>
                <p className="mt-4 leading-relaxed text-gray-700">
                  If the declared emergency prevented you from using another valid Medicare
                  enrollment period, you may qualify for a disaster or emergency Special Enrollment
                  Period. Ask Medicare which declaration and deadline apply to you.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-14">
          <div className="mx-auto max-w-4xl space-y-11">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                Can I change Medicare plans because of the wildfire?
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-gray-700">
                Possibly, but only in specific circumstances. Medicare.gov says an emergency
                Special Enrollment Period may be available when the declared disaster or emergency
                kept you from using another enrollment opportunity for which you were already
                eligible. Examples can involve enrollment in Original Medicare, Medicare Advantage
                or a Medicare drug plan, depending on the missed period.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-gray-700">
                Do not assume the wildfire creates a new plan-change right by itself. Call
                1-800-MEDICARE and explain which enrollment period you missed, how the emergency
                prevented you from using it and the dates involved. Ask whether there is still
                time to make the change and when coverage would start.
              </p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-gray-900">What to do now</h2>
              <ol className="mt-5 space-y-5 text-lg leading-relaxed text-gray-700">
                <li>
                  <strong className="text-gray-900">1. Protect immediate health needs.</strong> Call
                  911 for urgent medical help. Contact your doctor, dialysis center, plan or pharmacy
                  as soon as normal access is interrupted.
                </li>
                <li>
                  <strong className="text-gray-900">2. Keep a simple record.</strong> Note the dates
                  you were displaced, prescriptions or equipment lost, calls made and any enrollment
                  deadline the emergency prevented you from meeting.
                </li>
                <li>
                  <strong className="text-gray-900">3. Call the right Medicare contact.</strong> Use
                  your plan&apos;s member-service number for plan benefits. Call 1-800-MEDICARE for
                  Original Medicare, replacement-equipment or enrollment questions.
                </li>
                <li>
                  <strong className="text-gray-900">4. Verify before changing coverage.</strong> If
                  you believe you qualify for a Special Enrollment Period, confirm eligibility and
                  the applicable deadline with Medicare before submitting a change.
                </li>
              </ol>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6">
                <h2 className="text-xl font-bold text-gray-900">Organize prescription information</h2>
                <p className="mt-3 leading-relaxed text-gray-700">
                  Keep an up-to-date list of medications, doses and pharmacies so a replacement or
                  emergency refill can be reviewed accurately.
                </p>
                <Link
                  href="/rx-drug-review"
                  className="mt-4 inline-block font-semibold text-blue-700 hover:underline"
                >
                  Use the prescription review guide →
                </Link>
              </div>
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6">
                <h2 className="text-xl font-bold text-gray-900">Find local Medicare guidance</h2>
                <p className="mt-3 leading-relaxed text-gray-700">
                  Start with our Spokane Medicare guide for enrollment basics, official resources
                  and questions to prepare before asking for help.
                </p>
                <Link
                  href="/medicare-spokane"
                  className="mt-4 inline-block font-semibold text-blue-700 hover:underline"
                >
                  Medicare help in Spokane →
                </Link>
              </div>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-gray-900">Common questions</h2>
              <div className="mt-6 space-y-6">
                {faqItems.map((item) => (
                  <div key={item.question}>
                    <h3 className="text-xl font-semibold text-gray-900">{item.question}</h3>
                    <p className="mt-2 leading-relaxed text-gray-700">{item.answer}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h2 className="text-xl font-bold text-gray-900">Official sources reviewed</h2>
              <ul className="mt-4 space-y-3 text-gray-700">
                <li>
                  <a
                    href={cmsAlertUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    CMS Washington wildfire public health emergency alert
                  </a>{" "}
                  for Spokane-area conditions, prescription access, equipment replacement and
                  dialysis assistance.
                </li>
                <li>
                  <a href={cmsWildfireArchiveUrl} className="font-semibold text-blue-700 hover:underline">
                    CMS archive of wildfire emergencies
                  </a>{" "}
                  for the August 2026 Washington declaration.
                </li>
                <li>
                  <a
                    href={cmsEmergencyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    CMS current emergencies page
                  </a>{" "}
                  for new federal emergency updates.
                </li>
                <li>
                  <a
                    href={medicareDisasterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    Medicare.gov disaster and emergency guidance
                  </a>{" "}
                  for coverage access and disaster Special Enrollment Period rules.
                </li>
                <li>
                  <a
                    href={medicareSpecialEnrollmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    Medicare.gov Special Enrollment Period guidance
                  </a>{" "}
                  for additional enrollment timing information.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6 text-blue-950">
              <p className="font-semibold">Independent local reporting</p>
              <p className="mt-2 leading-relaxed">
                {siteConfig.legalName} is not affiliated with CMS, Medicare or any emergency-response
                agency. This page summarizes public information and does not determine eligibility
                for an enrollment period or benefit.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900">Update log</h2>
              <p className="mt-3 leading-relaxed text-gray-700">
                <time dateTime={marketUpdate.modifiedDate}>{marketUpdate.modifiedLabel}</time> —
                Updated the status of the federal emergency and clarified how to check personal
                enrollment deadlines and coverage for replacement supplies.
              </p>
              <p className="mt-3 leading-relaxed text-gray-700">
                <time dateTime={marketUpdate.publishedDate}>{marketUpdate.publishedLabel}</time> —
                Published the CMS wildfire guidance for Spokane County.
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
