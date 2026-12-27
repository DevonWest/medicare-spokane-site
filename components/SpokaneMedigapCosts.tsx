import MedigapVisitEstimate from "@/components/MedigapVisitEstimate";
import Link from "next/link";

const sourceLink = "font-semibold text-blue-800 underline underline-offset-2";

export default function SpokaneMedigapCosts() {
  return (
    <section id="spokane-plan-g-n-costs" aria-labelledby="medigap-costs-heading" className="scroll-mt-6 bg-blue-50 px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-4 text-lg leading-8 text-gray-800">
        <h2 id="medigap-costs-heading" className="text-3xl font-bold leading-tight text-gray-950">
          What do Plan G and Plan N cost in Spokane County?
        </h2>
        <p>
          For coverage starting January 1, 2027, Washington’s insurance commissioner lists the
          following Insurance Company of North America (INA) premiums for people age 65 and older.
          These are examples from one insurer. Confirm your rate, discounts and start date before switching.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse bg-white text-left text-base leading-6">
            <caption className="sr-only">Insurance Company of North America (INA) monthly and annualized premiums for Washington residents age 65 and older</caption>
            <thead className="bg-blue-100 text-gray-950">
              <tr>
                <th scope="col" className="p-2 sm:p-3">Medigap policy</th>
                <th scope="col" className="p-2 sm:p-3">Monthly premium</th>
                <th scope="col" className="p-2 sm:p-3">12 months at this rate</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200">
                <th scope="row" className="p-2 sm:p-3">Standard Plan G</th>
                <td className="p-2 sm:p-3">$298</td>
                <td className="p-2 sm:p-3">$3,576</td>
              </tr>
              <tr>
                <th scope="row" className="p-2 sm:p-3">Plan N</th>
                <td className="p-2 sm:p-3">$221</td>
                <td className="p-2 sm:p-3">$2,652</td>
              </tr>
              <tr className="border-t border-slate-200">
                <th scope="row" className="p-2 sm:p-3">High-deductible Plan G</th>
                <td className="p-2 sm:p-3">$70</td>
                <td className="p-2 sm:p-3">$840</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          At these rates, Plan N costs $77 less per month, or $924 less over 12 months, in premiums. For example, four office
          visits with a $20 Plan N copay each would use $80 of that saving, leaving $844 if all
          other costs were equal. Your result depends on your care. Plan N can also charge up to
          $50 for an emergency room visit without inpatient admission and leaves you responsible
          for any Part B excess charges. Both plans leave you responsible for the Part B deductible.
        </p>
        <p>
          The 2027 Part B deductible is $292. High-deductible Plan G has a separate $3,050 threshold in 2027.
          The $70 rate saves $2,736 in annual premiums compared with standard Plan G at these prices.
          If you paid $3,050 toward the high deductible and $292 with standard G for the same care,
          premiums plus those amounts would total $3,890 versus $3,868. That is $22 more with the
          high deductible in this example. The Part B deductible counts toward the high deductible.
          Budget separately for your Part B premium, prescription coverage and services outside these benefits.
        </p>
        <MedigapVisitEstimate />
        <p className="text-base">Check the 2027 amounts with Medicare’s{" "}
          <a className={sourceLink} href="https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles">Part B deductible announcement</a>{" "}
          and <a className={sourceLink} href="https://www.cms.gov/medicare/health-drug-plans/medigap/f-g-j-deductible-announcements">high-deductible Medigap notice</a>.
          {" "}<Link className={sourceLink} href="/medicare-enrollment-resources#washington-medigap">Check Washington switching rules</Link>.
        </p>
        <p>
          If your insurer just raised your premium, use our{" "}
          <Link href="/medigap-premium-increase-spokane" className={sourceLink}>rate notice checklist</Link>{" "}
          to compare a replacement quote with your new bill.
        </p>
        <p className="text-base">
          <a href="https://www.insurance.wa.gov/sites/default/files/2025-04/medicare-supp-plans.pdf" className={sourceLink}>
            Washington’s 2027 Medigap premium chart (PDF, page 2, rates as of December 14, 2026)
          </a>
          {" · "}
          <a href="https://www.medicare.gov/health-drug-plans/medigap/basics/compare-plan-benefits" className={sourceLink}>
            Medicare’s plan benefit comparison
          </a>
          {" · "}
          <Link href="/2027-medicare-costs" className={sourceLink}>2027 Medicare costs</Link>
        </p>
      </div>
    </section>
  );
}
