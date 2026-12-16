import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/site/LegalPage";
import { BUSINESS } from "@/lib/env";

export const metadata: Metadata = {
  title: "Terms and Conditions | BBE",
  description: "The terms that apply when you use the BBE website and send us a booking request.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms and Conditions"
      intro="Please read these terms before sending a booking request. By submitting the booking form, you agree to them."
      updated="December 16, 2026"
    >
      <LegalSection title="1. About these terms">
        <p>
          These terms apply to your use of this website and to booking requests you send to {BUSINESS.name} (Bless Bridal Events). Any
          service we provide is also governed by the written agreement or contract we sign with you, which takes priority over these terms
          if the two differ.
        </p>
      </LegalSection>

      <LegalSection title="2. Booking requests are not confirmed bookings">
        <ul>
          <li>Submitting the form sends us a request. It does not reserve your date or create a contract.</li>
          <li>We will contact you to discuss your event. A booking is confirmed only once we have both agreed on the arrangements in writing.</li>
          <li>We may decline a request, for example if we are already committed on your date.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Your information">
        <ul>
          <li>You agree to give accurate and complete details, including a working email address and contact number.</li>
          <li>Please only submit details about other people (such as your partner or family) if you have their permission.</li>
          <li>
            We handle your information as described in our <Link href="/privacy">Data Privacy Notice</Link>.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Prices">
        <p>
          Prices shown on this website are starting rates in Philippine pesos and are for guidance only. Your final package price, inclusions,
          payment schedule and any deposit are set out in the agreement we sign with you, and may depend on your date, location, guest count
          and requirements.
        </p>
      </LegalSection>

      <LegalSection title="5. Payments, changes and cancellations">
        <p>
          Payment terms, rescheduling, cancellation and refund rules are agreed with you in your service contract. Please review them carefully
          before signing. We do not collect payments through this website.
        </p>
      </LegalSection>

      <LegalSection title="6. Suppliers">
        <p>
          We may recommend, coordinate and communicate with third-party suppliers such as venues, caterers and photographers. Unless your
          contract says otherwise, each supplier is responsible for its own products and services under its own terms.
        </p>
      </LegalSection>

      <LegalSection title="7. Meetings and scheduling">
        <p>
          Meeting dates and times you choose on the form are preferences. We will confirm the actual meeting with you. If you book a slot
          through our online scheduler, that provider&apos;s terms also apply to the booking tool itself.
        </p>
      </LegalSection>

      <LegalSection title="8. Website content">
        <p>
          Photos, text and branding on this website belong to {BUSINESS.name} or are used with permission. Please don&apos;t copy or reuse them
          without our written consent. We aim to keep the website accurate, but it may contain errors or be temporarily unavailable.
        </p>
      </LegalSection>

      <LegalSection title="9. Acceptable use">
        <p>Please don&apos;t send false or misleading requests, spam, or anything that could harm the website or other people.</p>
      </LegalSection>

      <LegalSection title="10. Changes to these terms">
        <p>
          We may update these terms from time to time. The version shown here applies from the &ldquo;last updated&rdquo; date above. Terms you
          agreed to in a signed contract stay as agreed.
        </p>
      </LegalSection>

      <LegalSection title="11. Governing law">
        <p>These terms are governed by the laws of the Republic of the Philippines.</p>
      </LegalSection>

      <LegalSection title="12. Contact us">
        <p>
          Questions about these terms? Email <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> or call {BUSINESS.phone}. You can
          also read our <Link href="/faq">FAQ</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
