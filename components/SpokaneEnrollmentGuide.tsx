import Link from "next/link";
import type { ReactNode } from "react";

const dates = "https://www.medicare.gov/basics/get-started-with-medicare";
const planChanges = dates + "/get-more-coverage/joining-a-plan";
const specialPeriods = planChanges + "/special-enrollment-periods";
const linkStyle = "font-semibold text-blue-800 underline underline-offset-4 hover:text-blue-950 focus-visible:outline-2 focus-visible:outline-offset-4";

function Situation({
  id,
  question,
  children,
  guide,
  source,
}: {
  id: string;
  question: string;
  children: ReactNode;
  guide: [string, string];
  source: [string, string];
}) {
  return (
    <details id={id} className="scroll-mt-28 px-4 target:bg-blue-50 open:bg-blue-50 sm:px-5">
      <summary className="cursor-pointer py-4 text-lg font-semibold leading-7 text-blue-900 marker:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2">
        {question}
      </summary>
      <div className="space-y-3 pb-4 text-lg leading-8 text-slate-800">
        {children}
        <div className="flex flex-wrap gap-x-6 text-base leading-6">
          <Link prefetch={false} className={`inline-flex min-h-11 items-center ${linkStyle}`} href={guide[0]}>
            {guide[1]}
          </Link>
          <a className={`inline-flex min-h-11 items-center ${linkStyle}`} href={source[0]}>
            {source[1]}
          </a>
        </div>
      </div>
    </details>
  );
}

// Keep each answer available without JavaScript. Readers can compare more than one deadline.
export default function SpokaneEnrollmentGuide() {
  return (
    <section id="can-i-change-now" className="scroll-mt-28 bg-white px-4 py-8" aria-labelledby="spokane-enrollment-heading">
      <div className="mx-auto max-w-3xl">
        <h2 id="spokane-enrollment-heading" className="text-2xl font-bold leading-tight text-slate-950">
          Can I change my Medicare coverage now in Spokane?
        </h2>
        <p className="mt-3 text-lg leading-8 text-slate-800">
          Start with the coverage you have today. Open each question that fits. If you’re
          retiring and moving, for example, check both deadlines.
        </p>

        <h3 className="mb-3 mt-6 text-xl font-bold text-slate-900">I already have Medicare</h3>
        <div className="divide-y divide-blue-100 rounded-xl border border-blue-200">
          <Situation
            id="after-december-7"
            question="I missed December 7. Can I still change plans?"
            guide={["/medicare-part-d", "Check standalone Part D coverage"]}
            source={[specialPeriods, "Medicare’s Special Enrollment Periods"]}
          >
            <p>
              <strong>Check what changed.</strong> Missing December 7 alone doesn’t extend fall
              enrollment. A move, loss of coverage or a change in Medicaid or Extra Help eligibility
              may give you a Special Enrollment Period. The changes allowed depend on the event.
            </p>
            <p>
              If you have Original Medicare and just want to switch standalone drug plans, the
              January Medicare Advantage window doesn’t apply. Without another enrollment right,
              the usual annual window is October 15 through December 7 for a January 1 start.
            </p>
          </Situation>

          <Situation
            id="january-coverage"
            question="Can I switch Medicare Advantage plans in January?"
            guide={["/medicare-advantage", "Understand Medicare Advantage in Spokane"]}
            source={[planChanges, "Medicare’s plan enrollment dates"]}
          >
            <p>
              <strong>Already in Medicare Advantage on January 1?</strong> During Medicare
              Advantage Open Enrollment, January 1 through March 31, you can generally make one
              change. You can switch Medicare Advantage plans or return to Original Medicare
              and, if needed, join a separate Part D plan.
            </p>
            <p>
              If the plan receives a valid request on January 12, the change generally starts
              February 1. For a January 25 appointment, check the plan still in effect that day.
              The Part B General Enrollment Period also runs January through March. It lets
              people who missed Part B enrollment sign up for medical insurance.
            </p>
          </Situation>

          <Situation
            id="doctor-change"
            question="My new plan may not cover my doctor. What about my next visit?"
            guide={["/doctor-leaving-medicare-advantage-network-spokane", "Use the appointment call checklist"]}
            source={[specialPeriods, "Medicare’s rules for network changes"]}
          >
            <p>
              <strong>Check the appointment before changing care.</strong> Ask the plan and the
              office about the exact location, provider and date. For a procedure at a Spokane
              hospital, ask about the specialist, facility and imaging provider separately.
              Ask whether an existing authorization still applies and whether you can continue
              ongoing treatment temporarily.
            </p>
            <p>
              A doctor leaving a network does not automatically let you switch plans. If your
              notice describes a significant network change, call 1-800-MEDICARE to ask for
              an individual review.
            </p>
          </Situation>

          <Situation
            id="plan-ending"
            question="My plan is being discontinued. What happens next?"
            guide={["/2027-medicare-changes-spokane", "Check 2027 Spokane plan changes"]}
            source={[specialPeriods, "Medicare’s contract and nonrenewal rules"]}
          >
            <p>
              <strong>Look for a replacement plan in the letter.</strong> Confirm whether
              coverage transfers automatically, what date the old plan ends and the deadline
              for choosing another option. A contract ending early can have different dates
              from a year-end nonrenewal.
            </p>
            <p>
              If an individual Medicare Advantage plan ends without a replacement, you generally
              return to Original Medicare. Check drug coverage separately. Keep the notice as
              evidence of possible Medigap rights. For employer or union coverage, ask the
              benefits office what happens to any subsidy and family coverage before you act.
            </p>
          </Situation>

          <Situation
            id="washington-medigap"
            question="Can I switch from Medicare Advantage to Medigap in Washington?"
            guide={["/medicare-supplements", "Compare Spokane Medigap options"]}
            source={["https://www.insurance.wa.gov/insurance-resources/medicare/health-and-drug-plans/medigap-medicare-supplement-plan-coverage-and-costs", "Washington’s Medigap switching rules"]}
          >
            <p>
              <strong>Confirm two separate rights.</strong> First, when can you return to
              Original Medicare? Second, can you buy the Medigap policy you want? Ask the
              insurer to confirm acceptance and the effective date before leaving your plan.
              Check whether a <a href="https://www.medicare.gov/health-drug-plans/medigap/ready-to-buy/when" className={linkStyle}>Medigap enrollment protection</a> applies.
              You may otherwise face health screening. Arrange drug coverage separately.
            </p>
            <p>
              Washington allows people who already have Medigap to switch among plans B through N,
              or from Plan A to another Plan A, year-round without a written health questionnaire.
              That protection does not automatically apply when leaving Medicare Advantage.
            </p>
          </Situation>
        </div>

        <h3 className="mb-3 mt-6 text-xl font-bold text-slate-900">I’m turning 65, retiring or moving</h3>
        <div className="divide-y divide-blue-100 rounded-xl border border-blue-200">
          <Situation
            id="working-at-65"
            question="I’m turning 65 and still working. Can Part B wait?"
            guide={["/turning-65-medicare-spokane", "Follow the Spokane turning 65 checklist"]}
            source={[dates + "/sign-up/when-can-i-sign-up-for-medicare", "Medicare’s sign-up questions"]}
          >
            <p>
              <strong>Ask who pays first after your birthday.</strong> If you’re covered through your own job or a working
              spouse’s plan, ask the benefits office whether the plan pays first and whether
              you need Medicare. With fewer than 20 employees, the employer
              plan may leave bills unpaid if you delay Medicare. Check before your initial window closes.
            </p>
            <p>
              Look for a Medicare card with start dates. If you’re already enrolled, confirm
              your options with Social Security. A notice of creditable drug coverage can help
              document your Part D history. It doesn’t establish your right to delay Part B.
            </p>
          </Situation>

          <Situation
            id="leaving-work"
            question="I’m retiring at 67 or 70, or losing my job coverage. Which dates matter?"
            guide={["/working-past-65-medicare", "Plan the transition from job coverage"]}
            source={[dates + "/sign-up/when-does-medicare-coverage-start", "Medicare’s Part B timing rules"]}
          >
            <p>
              <strong>Write down your last day of work and your last day of coverage.</strong> If
              you delayed Part B with qualifying coverage through current employment, the usual
              deadline is eight months after work or coverage ends, whichever comes first. COBRA doesn’t extend it. If you already
              have Part A, ask the employer about <a className={linkStyle} href="https://www.ssa.gov/medicare/sign-up/part-b-only">Social Security’s CMS-L564 form</a>.
            </p>
            <p>
              If job coverage ends June 30, ask about a July 1 start before June ends.
              The <a href={specialPeriods} className={linkStyle}>separate opportunity to join a health or drug plan</a> generally
              lasts through August 31 in this example. Waiting can leave a gap. Keep the employer’s
              notice of creditable drug coverage.
            </p>
          </Situation>

          <Situation
            id="moving-to-spokane"
            question="I’m moving to Spokane from another state. Can I change plans?"
            guide={["/moving-to-spokane-medicare", "Use the Spokane moving checklist"]}
            source={[specialPeriods, "Medicare’s moving rules"]}
          >
            <p>
              <strong>Give your plan the new address and move date.</strong> Ask whether you’re
              leaving the service area or gaining new plan options. Either can open a chance to
              change Medicare Advantage or Part D coverage.
            </p>
            <p>
              For an eligible move from Idaho to Spokane in May, telling your plan before the
              move generally gives you April through July to switch. If you don’t tell the plan
              in advance, the usual window starts when you move and continues for two full months
              afterward. Confirm the effective date and check your new pharmacy before your next refill.
            </p>
          </Situation>
        </div>
        <p className="mt-4 text-base leading-7 text-slate-700">
          Sources checked <time dateTime="2026-12-26">December 26, 2026</time>. For individual
          enrollment dates, call <a href="tel:+18006334227" className={linkStyle}>1-800-MEDICARE</a> (TTY 1-877-486-2048).
        </p>
      </div>
    </section>
  );
}
