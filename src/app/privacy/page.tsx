import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/site/LegalPage";
import { BUSINESS } from "@/lib/env";

export const metadata: Metadata = {
  title: "Data Privacy Notice | BBE",
  description: "How BBE collects, uses, stores and protects the personal information you share with us.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Data Privacy Notice"
      intro="How we collect, use and protect the personal information you share with us, in line with the Data Privacy Act of 2012 (Republic Act No. 10173)."
      updated="December 16, 2026"
    >
      <LegalSection title="1. Who we are">
        <p>
          {BUSINESS.name} (Bless Bridal Events) is an event planning and coordination business based in {BUSINESS.location}. We are the
          personal information controller for the information you submit through this website.
        </p>
      </LegalSection>

      <LegalSection title="2. What we collect">
        <p>When you send a booking request, we collect:</p>
        <ul>
          <li>Your full name, email address and contact number.</li>
          <li>Event details: event type, preferred date, number of guests, budget range, venue, theme, the services and suppliers you need or have booked, and package choices.</li>
          <li>For wedding packages, the names of the bride and groom and your preferred prenup date.</li>
          <li>Your preferred meeting date, time and location, and anything you write under &ldquo;Additional details&rdquo;.</li>
          <li>The date and time you agreed to our Terms and Conditions and this notice.</li>
        </ul>
        <p>
          We don&apos;t ask for government IDs, payment card details or other sensitive personal information through this website. Please
          don&apos;t include them in the form.
        </p>
      </LegalSection>

      <LegalSection title="3. Why we use it">
        <ul>
          <li>To review your request and contact you by email or phone about it.</li>
          <li>To schedule consultations and plan, coordinate and carry out your event if you book with us.</li>
          <li>To send you a confirmation that we received your request.</li>
          <li>To keep records required for our business, tax and legal obligations.</li>
        </ul>
        <p>We do not sell your information, and we do not use it for marketing unless you ask us to.</p>
      </LegalSection>

      <LegalSection title="4. Legal basis">
        <p>
          We process your information based on your consent, which you give by ticking the box on the booking form, and because it is needed
          to respond to your request and to perform any service agreement you enter into with us.
        </p>
      </LegalSection>

      <LegalSection title="5. Who we share it with">
        <p>Only with people and services that help us respond to you and run your event:</p>
        <ul>
          <li>Our planners and coordinators assigned to your event.</li>
          <li>Suppliers you choose to work with through us (for example, caterers or venues), and only the details they need.</li>
          <li>Service providers that run this website: secure database hosting, email delivery, and online scheduling if you book a meeting slot.</li>
          <li>Government authorities, when the law requires it.</li>
        </ul>
        <p>Some of these service providers may store data outside the Philippines. We use providers that protect it with appropriate safeguards.</p>
      </LegalSection>

      <LegalSection title="6. How we protect it">
        <p>
          Booking information is stored in a secured database. Only authorized {BUSINESS.name} staff with an admin account can view it, and all
          connections to this website are encrypted.
        </p>
      </LegalSection>

      <LegalSection title="7. How long we keep it">
        <p>
          We keep your information only as long as needed for the purposes above. Requests that don&apos;t lead to a booking, and records of
          completed events, are deleted once they are no longer needed for business, tax or legal reasons.
        </p>
      </LegalSection>

      <LegalSection title="8. Your rights">
        <p>Under the Data Privacy Act, you have the right to:</p>
        <ul>
          <li>Be informed about how your personal information is processed.</li>
          <li>Access the information we hold about you.</li>
          <li>Correct information that is inaccurate or incomplete.</li>
          <li>Object to processing, or withdraw your consent.</li>
          <li>Ask us to erase or block your information.</li>
          <li>Receive a copy of your information in a commonly used format.</li>
          <li>Claim damages, and file a complaint with the National Privacy Commission (privacy.gov.ph).</li>
        </ul>
        <p>Withdrawing consent may mean we can no longer respond to your request or provide our services.</p>
      </LegalSection>

      <LegalSection title="9. Contact us">
        <p>
          For privacy questions or to exercise your rights, email <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> or call{" "}
          {BUSINESS.phone}.
        </p>
        <p>
          See also our <Link href="/terms">Terms and Conditions</Link> and <Link href="/faq">FAQ</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
