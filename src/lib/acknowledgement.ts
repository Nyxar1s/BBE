import { BUSINESS } from "@/lib/env";
import { firstName } from "@/lib/format";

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

export function acknowledgement(b: BookingBasics) {
  const event = eventLabel(b.event_type);
  const pkg = `${event} (${b.service_package})`; // "Wedding (Full Service)"
  const date = formatLongDate(b.event_date);
  const sender = `${BUSINESS.name} Team`;

  return {
    subject: `Booking Request Received – ${pkg}`,
    greeting: `Hi ${firstName(b.full_name)},`,
    thanks: `Thank you for choosing ${BUSINESS.name} for your upcoming ${event.toLowerCase()} celebration!`,
    /** Split so the email can bold the package and date. */
    acknowledge: { before: "We are pleased to acknowledge your booking request for our ", pkg: `${pkg} package`, middle: ", scheduled for ", date, after: "." },
    review: "Our team has received your request and will review the details. We look forward to the opportunity to be part of your special day.",
    signOff: "Best regards,",
    sender,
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
    `${a.signOff}\n${a.sender}`,
  ].join("\n\n");
  return { subject: a.subject, body };
}
