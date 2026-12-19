import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/site/LegalPage";
import { SERVICES, WEDDING_PACKAGES } from "@/lib/content";
import { BUSINESS } from "@/lib/env";
import { bookingHref } from "@/lib/services";

export const metadata: Metadata = {
  title: "FAQ | BBE",
  description: "Answers to common questions about BBE's event planning services, booking requests, prices and privacy.",
};

const full = SERVICES.find((s) => s.name === "Full Service")!;
const half = SERVICES.find((s) => s.name === "Half Service")!;

const [basic, premium] = WEDDING_PACKAGES;

const FAQS: { q: string; a: React.ReactNode }[] = [
  {
    q: "What events do you plan?",
    a: "Weddings, debuts, birthdays and corporate events, plus other celebrations. Choose “Other” on the booking form and tell us about it.",
  },
  {
    q: "Where are you based?",
    a: `We're based in ${BUSINESS.location}.`,
  },
  {
    q: "Which service is right for me?",
    a: (
      <>
        <strong>Full Service</strong> is complete planning and coordination, from your first meeting to the last dance, with a dedicated Lead
        Planner. <strong>Half Service</strong> is for clients who have already booked at least half of their suppliers and need help finishing
        the rest, plus full coordination on the day itself. With a <strong>Customized Package</strong>, you choose only the services and suppliers you need.
      </>
    ),
  },
  {
    q: "How much do your services cost?",
    a: (
      <>
        Full Service starts at ₱{full.price} and Half Service starts at ₱{half.price}. A Customized Package is priced by what you choose. The
        Basic Wedding Package is ₱{basic.price} and the Premium Wedding Package is ₱{premium.price}. Your final price depends on your event, and we agree on
        it with you before anything is confirmed.
      </>
    ),
  },
  {
    q: "What's in the wedding packages?",
    a: (
      <>
        Both cover attire, hair and makeup, decoration, prenup, photo and video, cake and full coordination. Premium adds a first-user gown and
        suit, airbrush makeup, a photo booth, and a dessert or cocktail station. <Link href="/services#packages">See the full lists</Link>.
      </>
    ),
  },
  {
    q: "Who will be there on the day?",
    a: "With Full Service and Half Service, a head coordinator with 5–7 assistants, supporting the couple and entourage from preparation through to the reception.",
  },
  {
    q: "Do I need an account to book?",
    a: "No. Just fill in the booking form with your details and event information.",
  },
  {
    q: "Is my date reserved once I submit the form?",
    a: "Not yet. The form sends a request, and its status starts as pending review. We'll contact you to discuss your event, and your date is confirmed once we've agreed on the details together.",
  },
  {
    q: "How will you contact me?",
    a: "By email, and by phone if needed, using the details you give on the form. You'll also get an email confirming we received your request.",
  },
  {
    q: "Can we meet before booking?",
    a: "Yes. Pick a preferred meeting date, time and place on the form (our office, your location, a cafe, Google Meet or Zoom), and we'll confirm it with you.",
  },
  {
    q: "How do you use my personal information?",
    a: (
      <>
        Only to respond to your request and plan your event. We never sell it. Read our <Link href="/privacy">Data Privacy Notice</Link> for
        the details and your rights.
      </>
    ),
  },
];

export default function FaqPage() {
  return (
    <LegalPage title="Frequently Asked Questions" intro="Quick answers about our services, booking requests and what happens next.">
      <div className="space-y-3">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="group lux-card overflow-hidden open:border-gold/50">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15.5px] font-semibold text-fg [&::-webkit-details-marker]:hidden">
              {q}
              <span aria-hidden="true" className="text-lg text-gold transition group-open:rotate-45">＋</span>
            </summary>
            <div className="px-5 pb-5 text-[14.5px] text-muted [&_a]:font-semibold [&_a]:text-gold-strong [&_a:hover]:underline [&_strong]:text-fg">
              {a}
            </div>
          </details>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-gold/35 bg-gold/[0.05] p-6 text-center">
        <h2 className="font-sans text-xl font-bold text-fg">Still have questions?</h2>
        <p className="mt-1 text-[14.5px] text-muted">
          Email <a className="font-semibold text-gold-strong hover:underline" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> or call{" "}
          {BUSINESS.phone}.
        </p>
        <Link
          href={bookingHref()}
          className="mt-4 inline-flex rounded-xl bg-fg px-5 py-3 text-sm font-semibold text-bg transition hover:bg-gold hover:text-ink dark:bg-gold dark:text-ink dark:hover:bg-gold-strong"
        >
          Send a booking request
        </Link>
      </div>
    </LegalPage>
  );
}
