import SpokaneAdvantageComparison from "@/components/SpokaneAdvantageComparison";
import SpokaneEnrollmentGuide from "@/components/SpokaneEnrollmentGuide";
import SpokaneVideo from "@/components/SpokaneVideo";
import Link from "next/link";
import type { ReactNode } from "react";

const link = "font-semibold text-blue-800 underline underline-offset-4";
const costs = "https://www.medicare.gov/health-drug-plans/part-d/basics/costs";
const coverage = "https://www.medicare.gov/basics/get-started-with-medicare/sign-up/when-does-medicare-coverage-start";

function Note({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="border-b border-blue-100 bg-blue-50 px-4 py-8" aria-labelledby="spokane-guide-note">
      <div className="mx-auto max-w-3xl space-y-4 text-lg leading-8 text-gray-800">
        <h2 id="spokane-guide-note" className="text-2xl font-bold leading-tight text-slate-950">{heading}</h2>
        {children}
      </div>
    </section>
  );
}

export function PartDCosts() {
  return (
    <>
      <p>
        In 2027 the maximum Part D deductible is <strong>$700</strong>, up from $615 in 2026.
        Some plans charge less or have no deductible. The annual out-of-pocket threshold for covered Part D drugs
        rises from $2,100 to <strong>$2,400</strong>. Once you reach it, you pay $0 for covered Part D drugs
        for the rest of that calendar year.
      </p>
      <p>
        The deductible counts toward the threshold. Certain payments on your behalf count too.
        Premiums and drugs your plan does not cover are separate.{" "}
        <a className={link} href={costs}>Check Medicare’s Part D cost rules</a>.
      </p>
    </>
  );
}

export default function SpokaneGuideUpdate({ path }: { path: string }) {
  switch (path) {
    case "/medicare-annual-enrollment-spokane":
      return <Note heading="What if December 7 has passed?">
        <p>Check your current coverage and any letter from your plan first. A plan ending,
          a provider leaving a network and losing employer coverage can lead to different next steps.{" "}
          <Link href="/medicare-enrollment-resources#can-i-change-now" className={link}>Check which enrollment dates apply to you</Link>.
        </p>
      </Note>;
    case "/medicare-advantage":
      return <SpokaneAdvantageComparison />;
    case "/medicare-part-d":
      return <Note heading="What changes for Medicare Part D in 2027?">
        <PartDCosts />
        <details className="rounded-lg border border-blue-200 bg-white px-4">
          <summary className="cursor-pointer py-3 font-bold text-blue-950">What if I use two pharmacies in Spokane?</summary>
          <p className="mb-3">Run the same prescriptions in <a className={link} href="https://www.medicare.gov/plan-compare/">Medicare Plan Compare</a> with
            the same quantities and supply length at each location. A pharmacy can accept the plan and still charge more than a preferred location.</p>
          <p className="mb-4">Suppose the annual drug estimate is $420 near home and $300 near your Spokane Valley clinic.
            At the same premium, that’s a $120 difference. If collecting each monthly refill adds a $12 trip, that costs $144 over a year,
            leaving the closer pharmacy $24 less expensive overall. These are sample amounts. <Link className={link} href="/rx-drug-review">Prepare a prescription review</Link>.</p>
        </details>
        <p>For example, if $700 of covered drug spending counts toward your 2027 threshold in January,
          another $1,700 in qualifying costs would bring you to $2,400. Check the running total on your
          Explanation of Benefits. <Link className={link} href="/2027-medicare-costs">See 2027 Medicare premiums and income adjustments</Link>.</p>
      </Note>;
    case "/rx-drug-review":
      return <Note heading="Would a lower premium save you money in 2027?">
        <p>Imagine the same prescriptions at two Spokane pharmacies. One option costs $12 a month in premiums
          plus $720 for the year in prescriptions, or $864 total. The other costs $24 a month plus $480 for
          prescriptions, or $768 total. The higher premium saves $96 in this example. Both estimates include
          any drug deductible. These figures illustrate how to compare costs. Check your plan for actual prices.</p>
        <p>Use your actual medications and pharmacy locations in{" "}
          <a className={link} href="https://www.medicare.gov/plan-compare/">Medicare Plan Compare</a>.
          For 2027, check the <Link className={link} href="/medicare-part-d">$700 maximum deductible
          and $2,400 covered drug threshold</Link> before comparing annual costs.</p>
      </Note>;
    case "/medicare-enrollment-resources":
      return <><SpokaneEnrollmentGuide /><Note heading="Missed your first chance to enroll in Part B?">
        <p>If you missed your initial window, first check whether a Special Enrollment Period applies.
          If it does not, the General Enrollment Period runs January 1 through March 31, 2027.
          For example, signing up for Part B in January through this period starts coverage February 1.
          A late penalty may apply.</p>
        <p>This is a Part B example. Choosing a health or drug plan has separate rules.{" "}
          <a className={link} href={coverage}>Check your Medicare start date</a> or{" "}
          <Link className={link} href="/working-past-65-medicare">review the timing when leaving work coverage</Link>.</p>
      </Note></>;
    case "/medicare-savings-program-extra-help-washington":
      return <Note heading="What can a prescription cost with Extra Help in 2027?">
        <p>Medicare lists copays of up to $5.80 for each covered generic and $14.40 for each covered
          brand-name drug at participating pharmacies. Some people pay less. The 2026 income and resource
          figures below apply to 2026. Check the latest limits before deciding whether to apply.{" "}
          <a href="https://www.medicare.gov/basics/costs/help/drug-costs" className={link}>Check Medicare’s Extra Help figures</a>.</p>
      </Note>;
    case "/medicare-advantage-vs-supplement-spokane":
      return <Note heading="Comparing Medicare costs for 2027 in Spokane">
        <p>The 2027 Part B deductible is $292. High-deductible Plan G has a $3,050 threshold.
          When you compare quotes, keep premiums separate from what you may pay for care.
          Compare that total with the costs for your own providers under a Medicare Advantage plan.{" "}
          <Link className={link} href="/medicare-supplements#spokane-plan-g-n-costs">See three Spokane Medigap premium examples and sources</Link>.</p>
      </Note>;
    case "/working-past-65-medicare":
      return <Note heading="Retiring from a Spokane school or university?">
        <p>Suppose your last day in the classroom is in June, but your benefits office confirms coverage
          through August. Write down both dates. Ask Social Security when to start Part B, and ask your
          benefits office when each family member’s coverage ends. Your last paycheck alone cannot tell you either date.</p>
        <p>If you have SEBB coverage through Spokane Public Schools or PEBB coverage through an employer
          such as WSU Spokane, ask whether you qualify for Washington’s PEBB retiree coverage.
          In most cases, the state must receive your election or eligible deferral within 60 days after
          coverage ends. Medicare-eligible members generally need both Part A and Part B for PEBB retiree coverage.
          Confirm your specific deadlines before choosing individual coverage.</p>
        <p><a className={link} href="https://www.hca.wa.gov/employee-retiree-benefits/retirees/new-retiree-enrollment">
          Washington retiree enrollment instructions</a>{" · "}
          <a className={link} href="https://www.hca.wa.gov/assets/perspay/50-880-pebb-retiree-checklist.pdf">State retirement checklist (PDF)</a></p>
        <SpokaneVideo topic="retirement" />
      </Note>;
    case "/medicare-appointment-checklist":
      return <div className="bg-blue-50 px-4 py-5">
        <p className="mx-auto max-w-3xl text-lg leading-8">
          <a href="/guides/spokane-medicare-appointment-checklist.pdf" className={link}>Print the one-page appointment checklist (PDF)</a>
          {" "}for yourself, a parent or a caregiver. No sign-up is needed. Keep personal details on your own copy.
        </p>
      </div>;
    default:
      return null;
  }
}
