import { BUSINESS, SOCIAL_LINKS } from "@/lib/env";
import { firstName } from "@/lib/format";
import { isWeddingPackage } from "@/lib/services";

/**
 * The "Booking Request Received" message sent to a client.
 * Used by the automatic confirmation email and by the admin's "Email client in Gmail" draft,
 * so both always say the same thing.
 */
type BookingBasics = { full_name: string; event_type: string; service_package: string; event_date: string };

/** "Other" bookings read as "event" ("your upcoming event celebration"). */
function eventLabel(eventType: string): string {
  return eventType === "Other" ? "Event" : eventType;
}

/** "2027-02-14" → "February 14, 2027" */
export function formatLongDate(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** "Wedding (Full Service) Package", "Debut (Customized) Package", "Basic Wedding Package" */
function packageLabel(b: BookingBasics): string {
  if (isWeddingPackage(b.service_package)) return b.service_package;
  return `${eventLabel(b.event_type)} (${b.service_package.replace(/ Package$/, "")}) Package`;
}

export function acknowledgement(b: BookingBasics) {
  const event = eventLabel(b.event_type);
  const pkg = packageLabel(b);
  const date = formatLongDate(b.event_date);
  const sender = `Bless Bridal Events (${BUSINESS.name})`;

  return {
    subject: `Booking Request Received – ${pkg}`,
    greeting: `Dear ${firstName(b.full_name)},`,
    thanks: `Thank you for choosing ${sender} for your upcoming ${event.toLowerCase()} celebration!`,
    /** Split so the email can bold the package and date. */
    acknowledge: { before: "We are pleased to acknowledge receipt of your booking request for our ", pkg, middle: ", scheduled for ", date, after: "." },
    review: "Our team will carefully review your booking details and get in touch with you regarding the next steps. We appreciate the opportunity to be considered as part of your special day and look forward to making your celebration memorable.",
    questions: "Should you have any questions or concerns, please feel free to contact us through any of the channels below.",
    signOff: "Warm regards,",
    sender,
    contact: [
      { label: "Phone", value: BUSINESS.phone, href: `tel:${BUSINESS.phone.replace(/\s/g, "")}` },
      { label: "Email", value: BUSINESS.email, href: `mailto:${BUSINESS.email}` },
      ...SOCIAL_LINKS.map((s) => ({ label: s.site, value: s.url, href: s.url })),
      { label: "Location", value: BUSINESS.location, href: null },
    ],
    closing: `Thank you for considering ${BUSINESS.name} for your special occasion!`,
  };
}

/** Plain-text version, for email drafts that can't hold formatting. */
export function acknowledgementText(b: BookingBasics): { subject: string; body: string } {
  const a = acknowledgement(b);
  const k = a.acknowledge;
  const body = [
    a.greeting,
    a.thanks,
    `${k.before}${k.pkg}${k.middle}${k.date}${k.after}`,
    a.review,
    a.questions,
    a.signOff,
    a.sender,
    ["Contact Information", ...a.contact.map((c) => `${c.label}: ${c.value}`)].join("\n"),
    a.closing,
  ].join("\n\n");
  return { subject: a.subject, body };
}
