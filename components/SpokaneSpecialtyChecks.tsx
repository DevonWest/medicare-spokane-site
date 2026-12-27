type SpecialtyCheck = {
  id: string;
  name: string;
  detail: string;
  question: string;
  url: string;
  source: string;
  phone?: string;
  extension?: string;
};

export const spokaneSpecialtyChecks: readonly SpecialtyCheck[] = [
  {
    id: "spokane-eye-clinic",
    name: "Spokane Eye Clinic",
    detail: "The clinic bills both medical and vision insurance. Ask the office how it will bill your visit before you check benefits.",
    question: "For this exam, should I use my routine vision benefit or my medical coverage? Is my eye doctor in that network at this office?",
    url: "https://www.spokaneeye.com/insurance-and-billing/",
    source: "Spokane Eye Clinic billing guide",
    phone: "509-623-9765",
  },
  {
    id: "northwest-orthopaedic-specialists",
    name: "Northwest Orthopaedic Specialists",
    detail: "The practice lists Medicare Advantage plans separately. If you expect surgery, ask the office for the surgeon’s name and the facility’s billing name.",
    question: "Are the surgeon and the surgery center both in my network? Do I need approval before the procedure?",
    url: "https://nworthospecialists.com/patient-resources/insurance-plans/",
    source: "Northwest Orthopaedic Specialists plan list",
    phone: "509-340-0455",
  },
  {
    id: "cancer-care-northwest",
    name: "Cancer Care Northwest",
    detail: "Cancer Care Northwest asks patients to report insurance changes. Its patient advocates can help with cost questions. Have the location and date of your next treatment ready.",
    question: "If my plan changes between visits, will my oncologist and treatment location still be in network? Does my next treatment need a new approval?",
    url: "https://www.cancercarenorthwest.com/insurance-coverage/",
    source: "Cancer Care Northwest insurance guide",
    phone: "509-228-1300",
  },
  {
    id: "spokane-digestive-disease-center",
    name: "Spokane Digestive Disease Center",
    detail: "New patients need a referral from a provider. The center distinguishes that referral from any approval your insurer requires. It also offers estimates for procedures at its surgery center.",
    question: "Does my plan require a separate referral or authorization? Does the estimate include the doctor, facility, anesthesia and any lab work?",
    url: "https://spokanedigestive.com/policies/",
    source: "Spokane Digestive referral and billing policies",
    phone: "509-838-5950",
    extension: "option 5",
  },
  {
    id: "providence-heart-institute",
    name: "Providence Heart Institute",
    detail: "The Spokane Cardiology Center lists 62 W. 7th Ave., suites 320 and 450, on the Sacred Heart campus. Use the suite on your appointment notice when checking your cardiologist.",
    question: "Is my cardiologist in network at this office? If I need heart testing, where will it take place and who will bill for it?",
    url: "https://www.providence.org/locations/wa/spokane-cardiology",
    source: "Providence Spokane cardiology location",
  },
  {
    id: "st-lukes-outpatient-therapy",
    name: "Providence St. Luke’s Outpatient Therapy",
    detail: "St. Luke’s lists physical, occupational and speech therapy at 711 S. Cowley, suite 310, in Spokane. Specify outpatient therapy when checking costs after a hospital or rehabilitation stay.",
    question: "What will I pay for each physical therapy visit at this address? How many visits are approved, and when would my therapist need to request more?",
    url: "https://www.providence.org/locations/wa/st-lukes/outpatient-therapy",
    source: "St. Luke’s outpatient rehabilitation services",
  },
];

export default function SpokaneSpecialtyChecks() {
  return (
    <section id="spokane-specialty-checks" aria-labelledby="specialty-checks-heading"
      className="scroll-mt-24 border-t border-slate-200 bg-white px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <h2 id="specialty-checks-heading" className="text-3xl font-bold text-gray-900">
            Is my Spokane specialist in my Medicare Advantage network?
          </h2>
          <p className="mt-4 text-lg leading-8 text-gray-800">
            Call the member services number on your plan card with your full plan name, appointment
            date and office address. Ask the question for your visit below, then confirm the answer
            with the office. Write down the date and the plan’s reference number.
          </p>
          <p className="mt-3 text-base leading-7 text-slate-700">
            We checked these provider pages on <time dateTime="2026-12-26">December 26, 2026</time>.
            A listing alone cannot confirm coverage for your specific 2027 plan.
          </p>
        </div>
        <div className="mt-7 grid gap-x-12 gap-y-6 lg:grid-cols-2">
          {spokaneSpecialtyChecks.map(check => (
            <article key={check.id} id={check.id} className="scroll-mt-24 border-t border-slate-200 pt-5">
              <h3 className="text-2xl font-bold text-gray-900">{check.name}</h3>
              <p className="mt-3 text-lg leading-8 text-gray-800">{check.detail}</p>
              <p className="my-4 border-l-4 border-teal-600 pl-4 text-lg font-medium leading-8 text-slate-900">
                “{check.question}”
              </p>
              {check.phone && (
                <p className="text-base text-slate-800">
                  Billing office{" "}
                  <a href={`tel:+1${check.phone.replaceAll("-", "")}`}
                    className="inline-flex min-h-11 items-center font-semibold text-blue-800 underline underline-offset-4">
                    {check.phone}
                  </a>
                  {check.extension && `, ${check.extension}`}
                </p>
              )}
              <a href={check.url} className="inline-flex min-h-11 items-center font-semibold text-blue-800 underline underline-offset-4">
                {check.source}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
