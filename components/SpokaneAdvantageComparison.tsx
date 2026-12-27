import Link from "next/link";
import { market2027 } from "@/lib/spokaneMarket";

const link = "font-semibold text-blue-800 underline underline-offset-4 hover:text-blue-950";
const providers = [
  ["Providence", "/providence-medicare-advantage-plans-spokane", "Check the hospital and the medical group separately. Start with the hospital where you would have a procedure."],
  ["MultiCare and Rockwood", "/multicare-medicare-advantage-plans-spokane", "Check your doctor at the office you actually visit. Ask which facility handles referrals and tests."],
  ["Inland Imaging", "/inland-imaging-medicare-plans-spokane", "Ask about the scan location, the clinician reading the study and any approval needed before scheduling."],
] as const;

export default function SpokaneAdvantageComparison() {
  return (
    <section id="compare-spokane-plans" aria-labelledby="spokane-ma-heading" className="scroll-mt-28 border-b border-slate-200 bg-slate-50 px-4 py-9">
      <div className="mx-auto max-w-4xl space-y-5 text-lg leading-8 text-slate-800">
        <h2 id="spokane-ma-heading" className="text-3xl font-bold leading-tight text-slate-950">
          Which Medicare Advantage plans can I compare in Spokane County for 2027?
        </h2>
        <p>Medicare lists {market2027.total} plans in the county. Start with the group that fits your situation.
          Availability depends on your home address and eligibility. The counts include insurers our agency does not represent.</p>
        <dl className="grid gap-3 sm:grid-cols-3">
          {[
            [market2027.mapd, "With drug coverage", "Excludes Special Needs Plans"],
            [market2027.medicalOnly, "Without drug coverage", "Check how you will cover prescriptions"],
            [market2027.snp, "Special Needs Plans", "Additional eligibility rules apply"],
          ].map(([count, title, detail]) => (
            <div key={title} className="flex flex-col rounded-xl border border-blue-100 bg-white p-4">
              <dt className="font-bold leading-6 text-blue-950">{title}</dt>
              <dd className="mt-2"><span className="block text-3xl font-bold tabular-nums text-teal-800">{count}</span>
                <span className="mt-1 block text-base leading-6 text-slate-700">{detail}</span></dd>
            </div>
          ))}
        </dl>
        <p className="text-base leading-7">Based on <a className={link} href="https://www.cms.gov/medicare/coverage/prescription-drug-coverage">CMS 2027 Landscape</a>, checked December 26, 2026.{" "}
          <Link className={link} href="/2027-medicare-changes-spokane#spokane-plan-lookup">Look up a plan by name or public code</Link> or{" "}
          <a href="https://www.medicare.gov/plan-compare/" className={link}>compare all current plans on Medicare.gov</a>.</p>
        <h3 className="text-2xl font-bold leading-tight text-slate-950">Which doctors and hospitals would I keep?</h3>
        <ul className="divide-y divide-slate-200">
          {providers.map(([name, href, check]) => (
            <li className="py-3" key={name}><Link href={href} className={link}>{name}</Link>{" · "}{check}</li>
          ))}
        </ul>
        <details className="rounded-xl border border-blue-200 bg-white px-4">
          <summary className="cursor-pointer py-4 font-bold text-blue-900">How can two plans with the same premium cost different amounts?</summary>
          <div className="space-y-3 pb-4">
            <p>Suppose you need four specialist visits and one MRI. With a $35 specialist copay and a $200 scan,
              you pay $340. With a $20 visit and a $350 scan, you pay $430. The first option costs $90 less
              even though each visit costs more.</p>
            <p>These are illustrative in-network prices after any deductible. Check the exact facility, referral rules,
              other fees and <Link href="/medicare-part-d" className={link}>annual drug costs</Link>.
              Compare each plan’s medical spending limit separately for a year with more care.</p>
          </div>
        </details>
        <p>Reviewing a notice? <Link href="/medicare-enrollment-resources#can-i-change-now" className={link}>Check when you can change coverage</Link> before you make a decision.</p>
      </div>
    </section>
  );
}
