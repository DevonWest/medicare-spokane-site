/** Public availability only. Never forward form fields or referral parameters. */
export default function BookingOption({ requested = true, inline = false }: { requested?: boolean; inline?: boolean }) {
  if (inline) return (
    <a href="https://agencyforgecrm.com/book/spokane-medicare-review" rel="noreferrer" data-site-action="appointment_click"
      className="inline-flex min-h-11 items-center font-semibold text-teal-900 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">
      Choose a 30-minute phone review with Devon West
    </a>
  );
  return (
    <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50 p-4 text-left text-slate-900">
      <p className="font-bold">{requested ? "Want to choose a time now?" : "Prefer to choose a phone appointment?"}</p>
      <p className="mt-1 text-base leading-6">
        Talk with Devon West, a licensed insurance agent, for 30 minutes at no cost.
        {requested ? " Your request is saved. Scheduling is optional." : " You can book directly without submitting a request here."}
      </p>
      <a href="https://agencyforgecrm.com/book/spokane-medicare-review" rel="noreferrer"
        data-site-action="appointment_click"
        className="mt-3 inline-flex min-h-12 items-center justify-center rounded-lg bg-teal-800 px-4 py-3 text-center text-base font-semibold text-white hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-900">
        Choose a phone appointment
      </a>
      <p className="mt-2 text-sm leading-6">View Pacific times on our Health Insurance Options calendar. A time is reserved only after you complete the booking.</p>
    </div>
  );
}
