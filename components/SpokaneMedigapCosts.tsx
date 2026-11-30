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
          Washington’s October 8, 2026 rate chart lists these Asuris Northwest Health premiums for
          people age 65 and older in Spokane County. The rates took effect April 1, 2026. This is
          one insurer’s example. Check the price for your ZIP code, payment method, discounts and
          coverage start date, especially if you are shopping for 2027.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse bg-white text-left text-base leading-6">
            <caption className="sr-only">Asuris Medicare Supplement premiums for Spokane County residents age 65 and older</caption>
            <thead className="bg-blue-100 text-gray-950">
              <tr>
                <th scope="col" className="p-3">Medigap policy</th>
                <th scope="col" className="p-3">Monthly premium</th>
                <th scope="col" className="p-3">12 months at this rate</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200">
                <th scope="row" className="p-3">Standard Plan G</th>
                <td className="p-3">$394</td>
                <td className="p-3">$4,728</td>
              </tr>
              <tr>
                <th scope="row" className="p-3">Plan N</th>
                <td className="p-3">$294</td>
                <td className="p-3">$3,528</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          At these rates, Plan N saves $1,200 in premiums over 12 months. For example, four office
          visits with a $20 Plan N copay each would use $80 of that saving, leaving $1,120 if all
          other costs were equal. Your result depends on your care. Plan N can also charge up to
          $50 for an emergency room visit without inpatient admission and leaves you responsible
          for any Part B excess charges. Both plans leave you responsible for the Part B deductible.
        </p>
        <p>
          The annual Part B deductible is $283 in 2026 and $292 in 2027. For the
          high-deductible version of Plan G, the annual threshold is $2,950 in 2026 and $3,050 in 2027.
          The table shows standard Plan G. Budget separately for your Part B premium and any drug coverage.
        </p>
        <p>
          If your insurer just raised your premium, use our{" "}
          <Link href="/medigap-premium-increase-spokane" className={sourceLink}>rate notice checklist</Link>{" "}
          to compare a replacement quote with your new bill.
        </p>
        <p className="text-base">
          <a href="https://www.insurance.wa.gov/sites/default/files/2025-04/medicare-supp-plans.pdf" className={sourceLink}>
            Washington’s approved Medigap premium chart (PDF)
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
