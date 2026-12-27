import Link from "next/link";
import { market2026 as prior, market2027 as current } from "../lib/spokaneMarket";
import SpokanePlanLookup from "./SpokanePlanLookup";

const link = "font-semibold text-blue-800 underline underline-offset-4";
const groups = [
  ["With drug coverage, excluding special needs plans", prior.mapd, current.mapd],
  ["Without drug coverage", prior.medicalOnly, current.medicalOnly],
  ["Special Needs Plans (SNPs)", prior.snp, current.snp],
] as const;

export default function SpokaneMarketReport() {
  return (
    <section id="spokane-plan-lookup" aria-labelledby="county-report-heading"
      className="mx-auto my-8 max-w-4xl scroll-mt-28 text-base leading-7 text-slate-800">
      <p className="font-semibold text-blue-800">Spokane County · December 26, 2026</p>
      <h2 id="county-report-heading" className="mt-1 text-3xl font-bold leading-tight text-slate-950">
        Which Medicare Advantage plans are changing in 2027?
      </h2>
      <p className="mt-3 text-lg leading-8">
        Medicare lists <strong>{current.total} plans for 2027, down from {prior.total} in 2026</strong>.
        If you received a letter, check your plan code first. A new name, a plan ending and a change in your doctor’s network have different consequences.
      </p>
      <SpokanePlanLookup />

      <div className="my-5 space-y-3">
        <p><strong>If your notice says nonrenewal for 2027,</strong> Medicare lists a special enrollment period
          from December 8, 2026 through February 28, 2027. Check when new coverage starts and how you’ll fill prescriptions in the meantime.
          Other contract endings can have different deadlines.{" "}
          <a className={link} href="https://www.medicare.gov/basics/get-started-with-medicare/get-more-coverage/joining-a-plan/special-enrollment-periods">Check Medicare’s rules for your notice</a>.
        </p>
        <p><strong>If your plan continues,</strong> check your doctor, hospital and pharmacy for the new year.
          A listing here can’t confirm your eligibility, enrollment or network.{" "}
          <Link className={link} href="/spokane-medicare-provider-networks">Check Spokane provider networks</Link>.
        </p>
      </div>

      <h3 className="mt-8 text-2xl font-bold text-slate-950">How Spokane County’s choices changed</h3>
      <p className="mt-3">
        Of the 59 previous codes, 38 appear again. CMS lists 18 with only a termination or nonrenewal,
        two that point to a different code, and one with multiple outcomes. Nine codes appear only in the 2027 list.
      </p>
      <table className="mt-4 w-full table-fixed text-left tabular-nums">
        <caption className="sr-only">Spokane County Medicare Advantage listings by type and year</caption>
        <thead className="bg-slate-100">
          <tr><th scope="col" className="w-1/2 p-2">Plan type</th>
            <th scope="col" className="p-2 text-center">2026</th>
            <th scope="col" className="p-2 text-center">2027</th></tr>
        </thead>
        <tbody>
          {groups.map(([label, count, next]) => (
            <tr key={label} className="border-b border-slate-200">
              <th scope="row" className="p-2 font-medium">{label}</th>
              {[count, next].map((n, year) => (
                <td key={year} className="p-2 text-center text-lg font-semibold">
                  {n}
                  <div aria-hidden="true" className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={year === 0 ? "h-full bg-slate-500" : "h-full bg-blue-700"} style={{ width: `${100 * n / 30}%` }} />
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="font-bold"><th scope="row" className="p-2">All plans</th>
            <td className="p-2 text-center">{prior.total}</td><td className="p-2 text-center">{current.total}</td></tr>
        </tfoot>
      </table>
      <p className="mt-3">
        MultiCare Health Plan has two listings in the 2027 county file and none in the 2026 file.
        Providence Medicare Advantage Plans had two in 2026 and none in 2027. You can check{" "}
        <Link className={link} href="/providence-medicare-advantage-plans-spokane">plans that include Providence providers</Link> separately.
      </p>

      <h3 className="mt-7 text-xl font-bold text-slate-950">What about premiums and medical bills?</h3>
      <p className="mt-2">
        We compared individual plans with drug coverage, excluding SNPs because they have additional eligibility requirements.
        Of those, <strong>{current.zeroPremium} of {current.mapd}</strong> list a $0 monthly plan premium for 2027,
        compared with {prior.zeroPremium} of {prior.mapd} in 2026. You generally still pay the Part B premium and may have other costs.
      </p>
      <p className="mt-3">
        The median annual limit on what you pay for covered in-network medical services rose from{" "}
        <strong>${prior.medianLimit.toLocaleString("en-US")} to ${current.medianLimit.toLocaleString("en-US")}</strong>.
        Among the 15 plan codes in this group that appear both years, 13 have higher limits.
        This limit excludes premiums and Part D prescriptions. Your actual spending depends on the care you use.
      </p>
      <details className="mt-5 border-y border-slate-200">
        <summary className="cursor-pointer py-3 font-semibold text-blue-900">Sources and how we counted plans</summary>
        <div className="space-y-3 pb-4">
          <p>
            Health Insurance Options compared the{" "}
            <a className={link} href="https://www.cms.gov/medicare/coverage/prescription-drug-coverage">CMS Landscape files</a>{" "}
            for 2026 (September release) and 2027 (November release checked against December changes).
            We counted each Spokane County contract, plan and segment once per year. We excluded employer-only plans,
            standalone drug plans and PACE. The figures cover all qualifying listings, including plans our agency does not represent.
          </p>
          <p>
            Each plan counts equally. The median is the middle value after sorting limits, averaging the middle two when the count is even.
            We matched the contract and plan portions of each 2026 code to the October 1{" "}
            <a className={link} href="https://www.cms.gov/data-research/statistics-trends-and-reports/medicare-advantagepart-d-contract-and-enrollment-data/plan-crosswalks/2027-part-cd-plan-crosswalk">CMS 2027 plan crosswalk</a>.
            This national file lists renewals, consolidations and terminations. It does not identify your individual outcome or which addresses are affected by a service area change.
          </p>
        </div>
      </details>
      <p className="mt-5">Reviewing a replacement?{" "}
        <Link href="/medicare-advantage#compare-spokane-plans" className={link}>Compare Spokane Medicare Advantage costs and care locations</Link>{" "}
        or <Link href="/medicare-enrollment-resources#can-i-change-now" className={link}>check enrollment dates for your situation</Link>.
      </p>
      <p className="mt-5">
        Have your notice handy.{" "}
        <Link href="/contact" className={link}>Ask a licensed Spokane agent to review your options</Link>{" "}
        or <a className={link} href="https://www.medicare.gov/plan-compare/">compare plans on Medicare.gov</a>.
      </p>
    </section>
  );
}
