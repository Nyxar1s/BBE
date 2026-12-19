import { CUSTOM_SERVICES, CUSTOM_SUPPLIERS } from "@/lib/services";
import type { ServicePackage } from "@/lib/types";

export const PROCESS_STEPS = [
  { title: "Browse", text: "Explore our services and previous events." },
  { title: "Inquire", text: "Tell us about your event and what you need." },
  { title: "Meet", text: "Schedule a meeting to discuss your plans." },
  { title: "Book", text: "Finalize the details and book our service." },
];

/** Short highlights shown in the strip under the hero (taken from the service packages). */
const WEDDING_DAY = [
  "Head coordinator with 5–7 assistants",
  "Full support for bride, groom & entourage, from prep to reception",
  "Efficient supplier communication and on-time arrival",
  "Checking of the church and reception area",
  "Preparation of wedding details and essentials before the shoot",
];

export const SERVICES = [
  {
    name: "Full Service" as const,
    icon: "ring",
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80",
    summary: "Complete planning and coordination from your first meeting to the last dance.",
    subtitle: "Full Planning & Coordination",
    price: "60,000" as string | null,
    planningLabel: "Planning includes",
    lead: "A dedicated Lead Planner is assigned to your event, under the overall supervision of head coordinator",
    leadStrong: "Aike Amora",
    planning: [
      "Timeline built around your event date",
      "Financial handling and budget tracking",
      "Curated suppliers to fit your budget and taste",
      "Supervision of all supplier contracts",
      "Rehearsal scheduling for the ceremony's processional march",
      "One-on-one planning consultations and supplier follow-ups",
      "Complete checklist for the whole planning process",
    ],
    weddingDay: WEDDING_DAY,
  },
  {
    name: "Half Service" as const,
    icon: "sparkles",
    image: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80",
    summary: "Help finishing your plans, plus full coordination on the day itself.",
    subtitle: "Half Planning / On-the-Day Coordination",
    price: "40,000" as string | null,
    planningLabel: "Planning includes",
    lead: "For couples who have already booked at least 50% of their suppliers and need an extra hand finishing the rest.",
    leadStrong: "",
    planning: [
      "Guidance on which remaining suppliers to book",
      "Help making sure all needed purchases are made",
      "Supplier contracts submitted 1 week before the event",
    ],
    weddingDay: WEDDING_DAY,
  },
  {
    name: "Customized Package" as const,
    icon: "sliders",
    image: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=80",
    summary: "Build your own package. Choose only the services and suppliers you need.",
    subtitle: "Made to Fit Your Event",
    price: null,
    planningLabel: "Services to choose from",
    lead: "Already have most things covered, or have something different in mind? Tell us what you need and we'll prepare a quote for it.",
    leadStrong: "",
    planning: CUSTOM_SERVICES.filter((o) => o !== "Something else"),
    weddingDay: [] as string[],
    suppliers: CUSTOM_SUPPLIERS,
  },
];

/** Complete wedding packages, shown under the three services. */
export const WEDDING_PACKAGES = [
  {
    name: "Basic Wedding Package" as const,
    image: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=1000&q=80",
    summary: "The essentials for your wedding day, from attire to coordination.",
    price: "165,000",
    groups: [
      {
        title: "Entourage attire (2nd user)",
        items: [
          "Wedding gown with veil, cord, ring and coin pillows, headdress and fitting form",
          "Groom's American suit with long sleeves, pants and bow tie or necktie",
          "Parents of the bride and groom",
          "Maid of honor and best man",
          "4 bridesmaids",
          "4 groomsmen (barong with pants)",
          "3 bearers (barong with pants)",
          "3 flower girls (with basket)",
        ],
      },
      { title: "Hair & makeup", items: ["Bride (traditional makeup)", "2 mothers", "1 maid of honor", "4 bridesmaids", "3 flower girls"] },
      {
        title: "Decoration",
        items: [
          "Church: red carpet, bridal bouquet, corsage and petals",
          "Venue: music and lights, table centerpieces, stage with love seat and backdrop",
          "Bridal car decoration",
          "Free flower offertory",
        ],
      },
      { title: "Prenup", items: ["Free makeup artist", "Photographer", "2 sets of attire"] },
      {
        title: "Photo & video",
        items: [
          "100 printed pictures",
          "Same-day edit in HD, from preparation to reception",
          "Edited slideshow of prenup pictures",
          "Free USB with all soft copies",
        ],
      },
      {
        title: "Also included",
        items: [
          "Full wedding coordination",
          "Bridal car",
          "3-layer wedding cake (fondant look, chocolate moist and chiffon)",
          "Wine for toasting",
          "50 invitations with free envelopes",
          "50 giveaways",
          "Emcee with program and DJ for the reception",
        ],
      },
    ],
  },
  {
    name: "Premium Wedding Package" as const,
    image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80",
    summary: "First-user gown and suit, airbrush makeup, a photo booth and a dessert or cocktail station.",
    price: "240,000",
    groups: [
      {
        title: "Entourage attire",
        items: [
          "First-user wedding gown with veil, cord, ring and coin pillows, headdress and fitting form",
          "First-user groom's American suit with long sleeves, pants and bow tie or necktie",
          "Parents of the bride and groom (2nd user)",
          "Maid of honor and best man (2nd user)",
          "4 bridesmaids (2nd user)",
          "4 groomsmen, barong with pants (2nd user)",
          "3 bearers, barong with pants (2nd user)",
          "3 flower girls (2nd user)",
        ],
      },
      {
        title: "Hair & makeup",
        items: [
          "Bride (airbrush on the wedding day, traditional for the prenup)",
          "2 mothers",
          "1 maid of honor",
          "4 bridesmaids",
          "3 flower girls",
        ],
      },
      {
        title: "Decoration",
        items: [
          "Church: red carpet, bridal bouquet, corsage and petals",
          "Venue: table centerpieces, stage with love seat and backdrop",
          "Basic stage lights",
          "Bridal car decoration",
          "Free flower offertory",
        ],
      },
      { title: "Prenup", items: ["Free makeup artist", "Photographer", "3 sets of attire"] },
      {
        title: "Photo & video",
        items: [
          "100 printed pictures, selected and edited by the photographer",
          "Same-day edit video, from preparation to reception",
          "Edited slideshow of prenup pictures",
          "Prenup video teaser",
          "2 free USBs with all soft copies",
        ],
      },
      {
        title: "Also included",
        items: [
          "Full wedding coordination",
          "360 glam booth or photo mirror booth (2 hours)",
          "Dessert or cocktail station (80–100 guests)",
          "Bridal car",
          "3-layer wedding cake (fondant look)",
          "Wine for toasting",
          "50 invitations with free envelopes",
          "50 giveaways",
          "Emcee with program and DJ for the reception",
        ],
      },
    ],
  },
];

/** Price and full inclusions of a service or package, for the admin's booking page. */
export function inclusionsFor(name: string): { price: string; groups: { title: string; items: readonly string[] }[] } {
  const p = WEDDING_PACKAGES.find((x) => x.name === name);
  if (p) return { price: `₱${p.price}`, groups: p.groups };
  const s = SERVICES.find((x) => x.name === name);
  if (!s?.price) return { price: "On request", groups: [] }; // customized: the client's own choices say what's needed
  return {
    price: `Starts at ₱${s.price}`,
    groups: [
      { title: s.planningLabel, items: s.planning },
      { title: "On your wedding day", items: s.weddingDay },
    ],
  };
}

/** What the booking page shows beside the form for any service or package. */
export function offerFor(name: ServicePackage) {
  const s = SERVICES.find((x) => x.name === name);
  if (s) return { name, image: s.image, subtitle: s.subtitle, summary: s.summary, price: s.price, starting: true, label: s.planningLabel, items: s.planning, suppliers: s.suppliers };
  const p = WEDDING_PACKAGES.find((x) => x.name === name)!;
  return {
    name,
    image: p.image,
    subtitle: "Complete Wedding Package",
    summary: p.summary,
    price: p.price as string | null,
    starting: false,
    suppliers: undefined,
    label: "Package covers",
    items: p.groups.flatMap((g) => (g.title === "Also included" ? g.items : [g.title])),
  };
}

const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;

/** Shown until the admin publishes their own photos. */
export const SAMPLE_PHOTOS = [
  { image_url: u("photo-1519741497674-611481863552"), caption: "Wedding Celebration", description: null },
  { image_url: u("photo-1464366400600-7168b8af9bc3"), caption: "Garden Wedding", description: null },
  { image_url: u("photo-1511285560929-80b456fea0bc"), caption: "Reception Event", description: null },
  { image_url: u("photo-1507504031003-b417219a0fde"), caption: "Wedding Ceremony", description: null },
  { image_url: u("photo-1544078751-58fee2d8a03b"), caption: "Celebration Details", description: null },
  { image_url: u("photo-1509927083803-4bd519298ac4"), caption: "Elegant Reception", description: null },
  { image_url: u("photo-1511795409834-ef04bbd61622"), caption: "Reception Celebration", description: null },
  { image_url: u("photo-1532712938310-34cb3982ef74"), caption: "Outdoor Ceremony", description: null },
  { image_url: u("photo-1519167758481-83f550bb49b3"), caption: "Reception Details", description: null },
  { image_url: u("photo-1519225421980-715cb0215aed"), caption: "Wedding Celebration", description: null },
];

export const HERO_IMAGE = "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1800&q=80";
