import "server-only";
import { Resend } from "resend";
import { BUSINESS, SCHEDULING_URL, SITE_URL } from "@/lib/env";
import { acknowledgement } from "@/lib/acknowledgement";
import { formatDate, formatTime } from "@/lib/format";
import { serviceDetailRows } from "@/lib/services";

export type NewBooking = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  event_type: string;
  service_package: string;
  event_date: string;
  guest_count: number | null;
  meeting_date: string | null;
  meeting_time: string | null;
  meeting_location: string | null;
  details: string | null;
  service_details: unknown;
  consented_at: string;
};

function esc(s: unknown): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
}

function layout(title: string | null, body: string): string {
  return `<!doctype html><html><body style="margin:0;background:#faf6ea;font-family:Helvetica,Arial,sans-serif;color:#1c1a15">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px">
    <div style="background:#fff;border:1px solid #e9dfc5;border-top:4px solid #b8912f;border-radius:12px;padding:28px">
      ${title ? `<h1 style="font-family:Georgia,serif;font-weight:600;font-size:22px;margin:0 0 16px">${esc(title)}</h1>` : ""}
      ${body}
    </div>
    <p style="text-align:center;color:#8a8069;font-size:12px;margin-top:18px">${esc(BUSINESS.name)} · ${esc(BUSINESS.location)}</p>
  </div></body></html>`;
}

function detailsTable(b: NewBooking): string {
  const meeting = [b.meeting_date ? formatDate(b.meeting_date) : "", formatTime(b.meeting_time)].filter(Boolean).join(" at ");
  const rows: [string, string][] = [
    ["Contact number", b.phone],
    ["Event", b.event_type],
    ["Package", b.service_package],
    ["Preferred date", formatDate(b.event_date)],
    ["Guests", b.guest_count ? String(b.guest_count) : "Not specified"],
    ["Meeting", meeting || "No preference"],
    ["Meeting place", b.meeting_location || "No preference"],
    ...serviceDetailRows(b.service_package, b.service_details),
  ];
  return `<table style="width:100%;border-collapse:collapse;font-size:14px;margin:8px 0 16px">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 0;color:#6b6154;width:140px;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;font-weight:600">${esc(v)}</td></tr>`,
    )
    .join("")}</table>`;
}

/**
 * Sends the owner alert and the client acknowledgement.
 * Never throws: the booking is already saved, so an email problem must not fail the request.
 */
export async function sendNewBookingEmails(b: NewBooking): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const resend = new Resend(apiKey);
  const from = process.env.EMAIL_FROM || "BBE <onboarding@resend.dev>";
  const owner = process.env.OWNER_EMAIL || BUSINESS.email;
  const notes = b.details
    ? `<p style="margin:0 0 6px;color:#6b6154;font-size:13px">Additional details</p><div style="background:#faf6ea;border-radius:8px;padding:12px 14px;white-space:pre-wrap;font-size:14px">${esc(b.details)}</div>`
    : "";

  const ownerEmail = {
    from,
    to: owner,
    replyTo: b.email,
    subject: `New ${b.service_package} request: ${b.full_name} (${b.event_type}, ${formatDate(b.event_date)})`,
    html: layout(
      `New ${b.service_package} request`,
      `<p style="margin:0 0 4px;font-size:16px;font-weight:600">${esc(b.full_name)}</p>
       <p style="margin:0 0 12px"><a href="mailto:${esc(b.email)}" style="color:#9c7a24">${esc(b.email)}</a> · <a href="tel:${esc(b.phone.replace(/[^\d+]/g, ""))}" style="color:#9c7a24">${esc(b.phone)}</a></p>
       ${detailsTable(b)}${notes}
       <p style="margin:22px 0 0"><a href="${esc(`${SITE_URL}/admin/bookings/${b.id}`)}" style="display:inline-block;background:#b8912f;color:#14120d;text-decoration:none;font-weight:700;padding:11px 20px;border-radius:30px">Open in dashboard</a></p>
       <p style="color:#6b6154;font-size:13px;margin-top:14px">Reply to this email to contact the client directly.</p>`,
    ),
  };

  const ack = acknowledgement(b);
  const k = ack.acknowledge;
  const para = (html: string) => `<p style="margin:0 0 14px;line-height:1.6">${html}</p>`;
  const clientEmail = {
    from,
    to: b.email,
    replyTo: owner,
    subject: ack.subject,
    html: layout(
      null,
      para(esc(ack.greeting)) +
        para(esc(ack.thanks)) +
        para(`${esc(k.before)}<strong>${esc(k.pkg)}</strong>${esc(k.middle)}<strong>${esc(k.date)}</strong>${esc(k.after)}`) +
        para(esc(ack.review)) +
        para(esc(ack.questions)) +
        (SCHEDULING_URL
          ? para(`Want to lock in a consultation time? <a href="${esc(SCHEDULING_URL)}" style="color:#9c7a24;font-weight:600">Pick a meeting slot</a>.`)
          : "") +
        para(esc(ack.signOff)) +
        para(`<strong>${esc(ack.sender)}</strong>`) +
        `<p style="margin:14px 0 0;padding-top:14px;border-top:1px solid #e9dfc5;font-size:13px;line-height:1.7;color:#6b6154"><strong style="color:#1c1a15">Contact Information</strong><br>${ack.contact
          .map((c) => `${esc(c.label)}: ${c.href ? `<a href="${esc(c.href)}" style="color:#9c7a24">${esc(c.value)}</a>` : esc(c.value)}`)
          .join("<br>")}</p>` +
        `<p style="margin:14px 0 0;line-height:1.6">${esc(ack.closing)}</p>`,
    ),
  };

  const results = await Promise.allSettled([resend.emails.send(ownerEmail), resend.emails.send(clientEmail)]);
  results.forEach((r, i) => {
    const which = i === 0 ? "owner alert" : "client acknowledgement";
    if (r.status === "rejected") console.error(`Resend ${which} failed:`, r.reason);
    else if (r.value.error) console.error(`Resend ${which} failed:`, r.value.error);
  });
}
