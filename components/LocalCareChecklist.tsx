import Link from "next/link";

const questions: Record<string, [string, string, string, string]> = {
  "spokane-valley": [
    "Do my Valley clinic and Spokane hospital use the same network?",
    "Imagine your Rockwood clinician in Spokane Valley orders an outpatient procedure in Spokane. Ask for the procedure location and the billing names of the specialist and facility. Check each with your plan before comparing quotes.",
    "/multicare-medicare-advantage-plans-spokane", "Check MultiCare and Rockwood locations",
  ],
  cheney: [
    "What if I retire in Cheney and my spouse still has job coverage?",
    "Write down your last working day and each person’s last day of employer coverage. Ask HR which coverage continues for your spouse and how Medicare coordinates with it. Include any travel into Spokane for follow-up visits in your comparison.",
    "/working-past-65-medicare", "Use the retirement and employer coverage checklist",
  ],
  "airway-heights": [
    "Will a West Plains referral work at the imaging center I choose?",
    "Before you drive into Spokane, ask the ordering clinic where it sent the referral. Confirm the exact center, any prior approval and the radiologist’s separate bill with your plan. Ask whether another location closer to Airway Heights would cost less.",
    "/inland-imaging-medicare-plans-spokane", "Check imaging locations and billing",
  ],
  "liberty-lake": [
    "Can I live in Liberty Lake and keep a doctor in Idaho?",
    "Use your permanent Washington home address to compare available plans. For a routine visit in Post Falls or Coeur d’Alene, ask your plan about that office by address, any out-of-network charges and where the doctor sends lab work. Confirm the arrangement with the office too.",
    "/spokane-medicare-provider-networks", "Check cross-border care and provider networks",
  ],
  "medical-lake": [
    "Is a lower drug price worth an extra trip from Medical Lake?",
    "Compare the yearly total at your closest pharmacy with a second one on your regular route. If you would need a separate trip, check refill frequency, 90-day pricing and delivery before counting on the savings.",
    "/medicare-part-d", "Compare pharmacy costs for a full year",
  ],
  mead: [
    "How do I check a Mead referral to a North Spokane specialist?",
    "Ask which office the specialist uses for your first visit and where follow-up tests would happen. A plan may list the physician under another location. Verify the office address and any separate testing facility with the plan.",
    "/spokane-medicare-provider-networks#spokane-specialty-checks", "See questions to ask each specialty office",
  ],
  "deer-park": [
    "Which county should I use if I receive care in Deer Park?",
    "Use the county of your permanent home, even when your mailing address or usual clinic is in a different community. If you live in Stevens County and see doctors in Deer Park or Spokane, verify those offices against a plan available at home.",
    "/medicare-stevens-county", "Compare care across the county line",
  ],
};

export default function LocalCareChecklist({ slug }: { slug: string }) {
  if (slug === "spokane") return (
    <section aria-labelledby="spokane-neighborhoods" className="mt-6 space-y-3 text-lg leading-8">
      <h3 id="spokane-neighborhoods" className="text-xl font-bold text-slate-950">Planning care across Spokane neighborhoods</h3>
      <p><strong>South Hill.</strong> If a clinic sends you to the medical district for a test, check the billing address on the order and ask about a separate facility charge.{" "}
        <Link href="/zip/99203" className="font-semibold text-blue-800 underline">Review the South Hill imaging example</Link>.</p>
      <p><strong>North Spokane.</strong> If you use Holy Family and also see a specialist near Sacred Heart, check both hospitals and the specialist’s office by name for your exact plan.{" "}
        <Link href="/providence-medicare-advantage-plans-spokane" className="font-semibold text-blue-800 underline">Review Spokane hospital network differences</Link>.</p>
    </section>
  );
  const row = questions[slug];
  if (!row) return null;
  const [title, content, path, label] = row;
  return (
    <section className="mt-6 space-y-3 border-l-4 border-teal-600 bg-teal-50 p-5 text-lg leading-8" aria-labelledby="local-care-question">
      <h3 className="text-xl font-bold text-slate-950" id="local-care-question">{title}</h3>
      <p>{content}</p>
      <Link className="font-semibold text-blue-800 underline underline-offset-4" href={path}>{label}</Link>
    </section>
  );
}
