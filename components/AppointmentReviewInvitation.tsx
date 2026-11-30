import Link from "next/link";

export default function AppointmentReviewInvitation() {
  return (
    <aside aria-label="After your appointment" className="border-t border-gray-200 bg-white px-4 py-8">
      <p className="mx-auto max-w-3xl text-base leading-relaxed text-gray-700">
        Already met with our Spokane team? We welcome your thoughts about your appointment.{" "}
        <Link href="/review" className="font-semibold text-blue-700 underline">Share your experience</Link>.
      </p>
    </aside>
  );
}
