import Link from "next/link";
import PlanBudget from "@/components/PlanBudget";
import BookingOption from "@/components/BookingOption";
import MeetSpokaneAgents from "@/components/MeetSpokaneAgents";

const networks = [
  ["/providence-medicare-advantage-plans-spokane", "Providence doctors and hospitals"],
  ["/multicare-medicare-advantage-plans-spokane", "MultiCare and Rockwood clinics"],
  ["/inland-imaging-medicare-plans-spokane", "Inland Imaging locations"],
] as const;
const enrollment = "https://www.medicare.gov/basics/get-started-with-medicare/sign-up/when-can-i-sign-up-for-medicare";
const working = "https://www.medicare.gov/basics/get-started-with-medicare/medicare-basics/working-past-65";
const pharmacy = "https://www.medicare.gov/health-drug-plans/part-d/what-drug-plans-cover/pharmacies";

type Guide = {
  heading: string;
  example: string;
  links: readonly (readonly [string, string])[];
  budget?: boolean;
};
const guides: Readonly<Record<string, Guide>> = {
  "/medicare-advantage": {
    heading: "Will my Spokane care team be in network in 2027?",
    example: "Suppose you see a Rockwood specialist and have an upcoming procedure at a Providence hospital. Ask the plan to check the specialist at the exact office address, the hospital and any separate imaging provider. Confirm each with the office, using the full plan name and year. Ask whether the procedure needs a referral or approval.",
    links: networks,
    budget: true,
  },
  "/medicare-supplements": {
    heading: "How should I compare two Spokane Medigap quotes?",
    example: "Ask for the same plan letter, effective date and payment method. Write down what you would pay after any household discount and ask when the discount could end. If you’re comparing Plan G with Plan N, include the office and emergency visit copays that could apply under Plan N. Check your separate drug costs too.",
    links: [["/medigap-premium-increase-spokane", "What to do with a rate increase letter"], ["/medicare-part-d", "Compare separate drug coverage"]],
    budget: true,
  },
  "/medicare-part-d": {
    heading: "Could changing pharmacies lower my total drug costs?",
    example: "In Medicare Plan Compare, enter the exact drug, dose and refill schedule. Compare your usual Spokane pharmacy with a second location and mail order if available. Check each plan’s total yearly cost with premiums and drugs, then look at the monthly breakdown. An in-network pharmacy may still cost more than a preferred one.",
    links: [["https://www.medicare.gov/plan-compare/", "Compare costs on Medicare.gov"], [pharmacy, "Medicare’s pharmacy guidance"], ["/rx-drug-review", "Prepare for a prescription review"]],
    budget: true,
  },
  "/rx-drug-review": {
    heading: "What should I bring to a Spokane prescription review?",
    example: "Bring a current list with the name, strength, quantity and refill interval for each medicine. Include the street address of your pharmacy and one alternative you could get to. Keep those details for the appointment and leave them off the contact form.",
    links: [[pharmacy, "How preferred pharmacies work"], ["/medicare-part-d", "Check Part D costs and restrictions"]],
  },
  "/turning-65-medicare-spokane": {
    heading: "Turning 65 in Spokane while still working?",
    example: "Start with two dates. Find out when your employer plan would end and when Medicare would start. Ask your benefits office which coverage would pay first and whether your prescription coverage is creditable. Check with Social Security before delaying Part B, even if you plan to keep working.",
    links: [[enrollment, "Check your Medicare sign-up window"], ["/working-past-65-medicare", "Compare work coverage and Medicare"], ["/medicare-spokane", "Review your Spokane plan choices"]],
  },
  "/working-past-65-medicare": {
    heading: "What if my last day of work and my last day of coverage differ?",
    example: "Ask your employer for both dates in writing. If you’ll be using a Part B special enrollment period based on current employment, check the earlier date with Social Security. COBRA generally does not extend that window. Also ask how changing your insurance would affect any dependents staying on the plan.",
    links: [[working, "Medicare’s guide to working past 65"], [enrollment, "Verify enrollment timing"], ["/medicare-appointment-checklist", "Prepare for your appointment"]],
  },
  "/carriers": {
    heading: "Can I still buy a plan from a company listed here?",
    example: "We help existing clients as well as people shopping for coverage. A carrier listed here may service a policy without offering that plan to new members in your ZIP code. For 2027, first check which company issued your policy and which hospital or clinic you want to keep.",
    links: [["/providence-health-plan-ending-2027-washington", "If Providence issued your policy"], ["/spokane-medicare-provider-networks", "If you’re checking a Spokane doctor or hospital"]],
  },
  "/medicare-plan-review-spokane": {
    heading: "Which letter did you receive?",
    example: "A letter saying your insurance is ending calls for a different next step than a letter saying your doctor will leave a network. Keep the letter, the effective date and your plan card handy when you call.",
    links: [["/providence-health-plan-ending-2027-washington", "My Providence plan is ending"], ["/doctor-leaving-medicare-advantage-network-spokane", "My doctor is leaving the network"], ["/medigap-premium-increase-spokane", "My Medigap premium went up"]],
  },
  "/compare-medicare-options": {
    heading: "Which costs could change my decision?",
    example: "Compare a typical year and a year with extra specialist visits or an outpatient procedure. Check the cost at the Spokane facility you would use. Compare medical and prescription costs separately before adding them together.",
    links: [["/2027-medicare-costs", "Look up 2027 Medicare costs"], ["/spokane-medicare-provider-networks", "Check Spokane provider networks"]],
    budget: true,
  },
};

export default function SpokaneDecisionGuide({ path }: { path: string }) {
  const guide = guides[path];
  if (!guide) return null;
  return (
    <section className="bg-white px-4 py-9 text-slate-800" aria-labelledby="spokane-decision-title">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-2xl font-bold leading-tight text-slate-950" id="spokane-decision-title">{guide.heading}</h2>
        <p className="mt-3 text-lg leading-8">{guide.example}</p>
        <ul className="mt-3">
          {guide.links.map(([href, label]) => (
            <li key={href}><Link href={href} prefetch={false} className="inline-flex min-h-11 items-center py-2 text-base font-semibold text-blue-800 underline underline-offset-4">{label}</Link></li>
          ))}
        </ul>
        {guide.budget && <PlanBudget />}
        <MeetSpokaneAgents />
        <BookingOption requested={false} />
      </div>
    </section>
  );
}
