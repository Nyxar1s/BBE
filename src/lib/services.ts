import { formatDate } from "@/lib/format";
import type { ServicePackage } from "@/lib/types";

/* Questions that only appear on one service's booking form. */

export const BUDGET_RANGES = [
  "Below ₱300,000",
  "₱300,000 – ₱500,000",
  "₱500,000 – ₱1,000,000",
  "Above ₱1,000,000",
  "Not sure yet",
] as const;

export const VENUE_STATUSES = ["Already booked", "Still looking", "Need recommendations"] as const;

export const SUPPLIER_TYPES = [
  "Venue",
  "Catering",
  "Photo & Video",
  "Hair & Makeup",
  "Flowers & Styling",
  "Lights & Sounds",
  "Attire",
  "Cake",
] as const;

/* What a client can pick for a Customized Package. */
export const CUSTOM_SERVICES = [
  "On-the-day coordination",
  "Planning & consultations",
  "Supplier sourcing & coordination",
  "Guest list & seating layout",
  "Ceremony rehearsal",
  "Something else",
] as const;
export const CUSTOM_SUPPLIERS = [...SUPPLIER_TYPES, "Invitations & Giveaways", "Host / Emcee"] as const;
export const CUSTOM_OPTIONS = [...CUSTOM_SERVICES, ...CUSTOM_SUPPLIERS] as const;

/* The Premium package includes one of each, so the client picks. */
export const BOOTH_CHOICES = ["360 glam booth", "Photo mirror booth", "Not sure yet"] as const;
export const STATION_CHOICES = ["Dessert station", "Cocktail station", "Not sure yet"] as const;

export type CustomDetails = { needed_services: string[]; budget: string; venue: string | null; custom_request: string | null };
export type WeddingPackageDetails = {
  couple_names: string;
  venue_status: string;
  ceremony_venue: string | null;
  reception_venue: string | null;
  prenup_date: string | null;
  theme: string | null;
  booth?: string; // Premium only
  station?: string; // Premium only
};
export type FullServiceDetails = { budget: string; venue_status: string; venue: string | null; theme: string | null };
export type HalfServiceDetails = { booked_suppliers: string[]; venue: string | null; remaining_help: string | null };
export type ServiceDetails = FullServiceDetails | HalfServiceDetails | CustomDetails | WeddingPackageDetails;

/** Basic and Premium are complete wedding packages, so their event type is always Wedding. */
export function isWeddingPackage(service: string): boolean {
  return service === "Basic Wedding Package" || service === "Premium Wedding Package";
}

/** Human-readable rows for emails and the admin booking page. */
export function serviceDetailRows(service: ServicePackage | string, details: unknown): [string, string][] {
  if (!details || typeof details !== "object") return [];
  const d = details as Record<string, unknown>;
  const text = (v: unknown) => (typeof v === "string" && v.trim() ? v : "Not specified");
  /** Questions added later: left out for bookings made before they existed. */
  const added = (label: string, key: string): [string, string][] => (key in d ? [[label, text(d[key])]] : []);

  if (service === "Full Service") {
    return [
      ["Estimated budget", text(d.budget)],
      ["Venue status", text(d.venue_status)],
      ...added("Venue name / location", "venue"),
      ["Theme / motif", text(d.theme)],
    ];
  }
  if (service === "Half Service") {
    const booked = Array.isArray(d.booked_suppliers) ? (d.booked_suppliers as string[]) : [];
    return [
      ["Suppliers already booked", booked.length ? booked.join(", ") : "None listed"],
      ...added("Venue name / location", "venue"),
      ["Still needs help with", text(d.remaining_help)],
    ];
  }
  if (service === "Customized Package") {
    const needed = Array.isArray(d.needed_services) ? (d.needed_services as string[]) : [];
    const isSupplier = (n: string) => (CUSTOM_SUPPLIERS as readonly string[]).includes(n);
    return [
      ["Services needed", needed.filter((n) => !isSupplier(n)).join(", ") || "None listed"],
      ["Suppliers needed", needed.filter(isSupplier).join(", ") || "None listed"],
      ["Estimated budget", text(d.budget)],
      ...added("Venue name / location", "venue"),
      ["Request", text(d.custom_request)],
    ];
  }
  if (isWeddingPackage(service)) {
    return [
      ...added("Bride & groom", "couple_names"),
      ["Venue status", text(d.venue_status)],
      ...added("Ceremony venue", "ceremony_venue"),
      ...added("Reception venue", "reception_venue"),
      ...(("prenup_date" in d ? [["Preferred prenup date", d.prenup_date ? formatDate(String(d.prenup_date)) : "Not specified"]] : []) as [string, string][]),
      ["Theme / motif", text(d.theme)],
      ...added("Photo booth", "booth"),
      ...added("Food station", "station"),
    ];
  }
  return [];
}

export const SERVICE_FORM_COPY: Record<ServicePackage, { title: string; intro: string }> = {
  "Full Service": {
    title: "Full Service Booking",
    intro: "Complete planning and coordination. Tell us where you're starting from and we'll build the plan with you.",
  },
  "Half Service": {
    title: "Half Service Booking",
    intro: "For clients who've already booked at least half of their suppliers. Tell us what's done and what's left.",
  },
  "Customized Package": {
    title: "Customized Package Request",
    intro: "Tick the services and suppliers you need and we'll prepare a quote for you.",
  },
  "Basic Wedding Package": {
    title: "Basic Wedding Package Booking",
    intro: "A complete wedding package for ₱165,000. Tell us about your day and we'll go over the details with you.",
  },
  "Premium Wedding Package": {
    title: "Premium Wedding Package Booking",
    intro: "A complete wedding package for ₱240,000. Tell us about your day and we'll go over the details with you.",
  },
};

/** Short names used in the booking page address, e.g. /book?service=full */
export const SERVICE_SLUGS: Record<ServicePackage, string> = {
  "Full Service": "full",
  "Half Service": "half",
  "Customized Package": "custom",
  "Basic Wedding Package": "basic",
  "Premium Wedding Package": "premium",
};

export function serviceFromSlug(slug: string | undefined): ServicePackage | undefined {
  return (Object.keys(SERVICE_SLUGS) as ServicePackage[]).find((s) => SERVICE_SLUGS[s] === slug);
}

export function bookingHref(service?: ServicePackage): string {
  return service ? `/book?service=${SERVICE_SLUGS[service]}` : "/book";
}
