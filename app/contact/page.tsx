import BookingOption from "@/components/BookingOption";
import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import FriendlyIllustration from "@/components/FriendlyIllustration";
import LeadForm from "@/components/LeadForm";
import { siteConfig, telHref } from "@/lib/site";

const directionsHref =
  "https://www.google.com/maps/dir/?api=1&destination=Health+Insurance+Options+LLC%2C+820+S+McClellan+St%2C+Spokane+WA+99204&destination_place_id=ChIJQ2-bhXsYnlQRZDAugqU3coU";

export const metadata: Metadata = {
  title: "Spokane Medicare Office | Contact Health Insurance Options",
  description:
    "Visit, call, or message our Spokane Medicare and health insurance office at 820 South McClellan for no-cost help from licensed local agents.",
  alternates: { canonical: `${siteConfig.url}/contact` },
  openGraph: {
    title: "Spokane Medicare Office | Contact Health Insurance Options",
    description:
      "Visit, call, or message our Spokane office for local Medicare and health insurance help from licensed agents.",
    url: `${siteConfig.url}/contact`,
  },
};

export default function ContactPage() {
  return (
    <>
      <BreadcrumbSchema items={[{ name: "Home", path: "/" }, { name: "Contact" }]} />

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-800 to-blue-600 text-white py-16 landscape-mobile:py-5 px-4">
        <div className="max-w-5xl mx-auto">
          <nav aria-label="Breadcrumb" className="text-blue-200 text-sm mb-4 landscape-mobile:mb-2">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span>Contact</span>
          </nav>
          <h1 className="text-4xl landscape-mobile:text-2xl landscape-mobile:leading-snug md:text-5xl font-extrabold leading-tight mb-4 landscape-mobile:mb-2">
            Contact Our Spokane Medicare &amp; Health Insurance Office
          </h1>
          <p className="text-xl landscape-mobile:text-base text-blue-100 max-w-2xl">
            Talk to a licensed independent Medicare agent at our Spokane office or get help by
            phone. We serve Spokane, Spokane Valley, Liberty Lake, Cheney, Airway Heights, Medical
            Lake, Mead, Deer Park, and the surrounding Eastern Washington area.
          </p>
        </div>
      </section>

      <section className="py-12 px-4 bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-6">
            <div className="rounded-3xl border border-blue-100 bg-blue-50 p-6 shadow-sm sm:p-8">
              <div className="grid items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
                    Visit Our Spokane Office
                  </p>
                  <h2 className="mt-3 text-3xl font-bold text-gray-900">
                    Meet with a licensed local insurance agent in person.
                  </h2>
                  <p className="mt-4 max-w-2xl text-lg leading-relaxed text-gray-700">
                    Our office is on the lower level of the Providence Medical Building, suite LL-10. You can
                    meet with a licensed insurance agent in person or request help by phone. Learn
                    more about the local questions we can help with in our{" "}
                    <Link href="/medicare-spokane" className="font-semibold text-blue-700 hover:underline">
                      Spokane Medicare guide
                    </Link>
                    .
                  </p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center rounded-lg bg-blue-700 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-blue-800"
                >
                  Call {siteConfig.phone}
                </a>
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-lg border border-blue-200 bg-white px-5 py-3 text-base font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                >
                  Get Directions
                </a>
                <Link
                  href="#contact-form"
                  aria-label="Jump to the contact form"
                  className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-3 text-base font-semibold text-gray-900 transition-colors hover:bg-gray-50"
                >
                  Request Help Online
                </Link>
                  </div>
                </div>
                <div className="hidden lg:block">
                  <div className="mx-auto max-w-sm rounded-2xl border border-white/80 bg-white p-4 shadow-sm">
                    <FriendlyIllustration name="officeLocation" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-6">
              <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                <h3 className="text-2xl font-bold text-gray-900">{siteConfig.address.buildingName}</h3>
                <address className="mt-5 not-italic text-base leading-8 text-gray-800">
                  <p>{siteConfig.address.streetAddress}</p>
                  <p>
                    {siteConfig.address.addressLocality}, {siteConfig.address.addressRegion}{" "}
                    {siteConfig.address.postalCode}
                  </p>
                  <p>
                    Phone:{" "}
                    <a href={telHref} className="font-semibold text-blue-700 hover:underline">
                      {siteConfig.phone}
                    </a>
                  </p>
                  <p>
                    Email:{" "}
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      {siteConfig.email}
                    </a>
                  </p>
                  <p>Hours: {siteConfig.hours}</p>
                </address>
              </div>

              <div className="rounded-3xl border border-gray-200 bg-slate-50 p-6 shadow-sm sm:p-8">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-6 w-6"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 21s6-5.686 6-11a6 6 0 10-12 0c0 5.314 6 11 6 11z"
                    />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                </div>
                <h3 className="mt-4 text-2xl font-bold text-gray-900">Office map & directions</h3>
                <p className="mt-3 text-base leading-relaxed text-gray-700">
                  Use Google Maps for directions to 820 South McClellan Street. Inside the Providence Medical Building, look for suite LL-10 on the lower level.
                </p>
                <div className="mt-5 rounded-2xl border border-dashed border-blue-200 bg-white p-5 text-gray-700">
                  <p className="font-semibold text-gray-900">{siteConfig.address.buildingName}</p>
                  <p className="mt-2">
                    {siteConfig.address.streetAddress}
                    <br />
                    {siteConfig.address.addressLocality}, {siteConfig.address.addressRegion}{" "}
                    {siteConfig.address.postalCode}
                  </p>
                </div>
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center justify-center rounded-lg bg-blue-700 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-blue-800"
                >
                  Get Directions
                </a>
              </div>
            </div>

            <div className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm leading-relaxed text-blue-900">
              <p className="font-semibold mb-1">Important Medicare information</p>
              <p>{siteConfig.disclaimer}</p>
              <p className="mt-2">{siteConfig.nonAffiliation}</p>
            </div>
          </div>

          {/* Form */}
          <div id="contact-form" className="scroll-mt-[calc(var(--mobile-header-offset)+0.75rem)]">
            <LeadForm
              publicForm
              submitLabel="Request a Call or Email"
              successBody="Our Spokane team will follow up about your request. We typically respond the same business day during office hours."
              zipHelperText="Optional. Your ZIP code helps us check local coverage options."
              source="contact"
              heading="Send Us a Message"
              subheading="For an office or phone appointment, include a preferred day and time. Our team will confirm availability."
              showMessage
              showRequestReason
              disclosureText={`By submitting, you request contact from a licensed insurance professional at Health Insurance Options LLC about your insurance question. There is no obligation to enroll. ${siteConfig.disclaimer}`}
            />
            <BookingOption requested={false} />
          </div>
        </div>
      </section>
    </>
  );
}
