import { serviceDetailRows } from "@/lib/services";
import type { Booking } from "@/lib/types";

/** Labels used when answers were saved as text. */
const TEXT_LABELS = [
  "Estimated budget",
  "Venue",
  "Venue status",
  "Venue name / location",
  "Bride & groom",
  "Ceremony venue",
  "Reception venue",
  "Preferred prenup date",
  "Photo booth",
  "Food station",
  "Theme / motif",
  "Suppliers already booked",
  "Still needs help with",
  "Help needed",
  "Services needed",
  "Suppliers needed",
  "Request",
];

// Written by submitBooking when the database didn't have the phone, consent and service columns yet.
const SAVED_AS_TEXT = /^Contact number: ([^\n]+)\n(?:([\s\S]*?)\n)?Agreed to Terms and Privacy Notice: (\S+)(?:\n\n([\s\S]*))?$/;

/**
 * Prepares a booking for the dashboard. Bookings sent before migration 004 have the contact number,
 * consent and service answers inside "Additional details"; this puts them back where they belong.
 */
export function readBooking(row: Booking): { booking: Booking; answers: [string, string][] } {
  const saved = row.phone ? null : row.details?.replace(/\r\n/g, "\n").match(SAVED_AS_TEXT);
  if (!saved) return { booking: row, answers: serviceDetailRows(row.service_package, row.service_details) };

  const [, phone, answerText = "", consentedAt, details] = saved;
  const answers: [string, string][] = [];
  for (const line of answerText.split("\n")) {
    const label = TEXT_LABELS.find((l) => line.startsWith(`${l}: `));
    if (label) answers.push([label, line.slice(label.length + 2)]);
    else if (answers.length) answers[answers.length - 1][1] += `\n${line}`; // a multi-line answer
  }
  return {
    booking: {
      ...row,
      phone,
      consented_at: row.consented_at ?? (Number.isNaN(Date.parse(consentedAt)) ? null : consentedAt),
      details: details || null,
    },
    answers,
  };
}
