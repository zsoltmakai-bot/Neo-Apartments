export const copyFields = {
  home: {
    eyebrow: ["Small heading", "Neo Apartments"],
    heading: ["Main heading", "At home in\nBudapest."],
    body: ["Description", "Apartment rentals and property management in Budapest. Tell us about your stay or the apartment you own."],
    action: ["Services button", "Explore our services"],
    contactAction: ["Header contact button", "Get in Touch"],
  },
  services: {
    eyebrow: ["Small heading", "What We Do"],
    heading: ["Section heading", "Our Services"],
  },
  properties: {
    eyebrow: ["Small heading", "Budapest rentals"],
    heading: ["Section heading", "Apartments"],
    body: ["Description", "Explore apartments available through Neo."],
    note: ["Additional text", "Contact us for current availability."],
  },
  about: {
    eyebrow: ["Small heading", "Our approach"],
    heading: ["Section heading", "About Us"],
    body: ["About text", "Our roots are in Hungarian hotels and hospitality. Over 15 years, we’ve learned what makes a stay work: a clear arrival message, a spotless room and someone who answers when plans change. At Neo Apartments, we pair that experience with pricing tools, automated operations and clear owner reporting. Guests spend less time sorting out details, and owners can see what drives occupancy, costs and income."],
  },
  contact: {
    eyebrow: ["Small heading", "Contact"],
    heading: ["Section heading", "Talk to Neo"],
    body: ["Contact text", "Looking for an apartment or a management partner? Send us the dates or address and tell us what you need."],
  },
  footer: {
    copyright: ["Copyright text", "© 2026 Neo Apartments. All rights reserved."],
  },
} as const;

type CopyFields = typeof copyFields;
export type Section = keyof CopyFields;
export type SiteCopy = {
  [Group in Section]: { [Field in keyof CopyFields[Group]]: string };
};

export type Service = { id: string; title: string; description: string };
export type ImageSlot = "logo" | "hero";

export type SiteContent = {
  copy: SiteCopy;
  services: Service[];
  images: Record<ImageSlot, string>;
};

export const mediaBucket = "neo-site-images";
export const imageTypes: Readonly<Record<string, string>> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
export const maxImageBytes = 8 * 1024 * 1024;

const defaultServices: Service[] = [
  {
    "id": "service-0",
    "title": "Short-term Property Management",
    "description": "From the first listing photo to the last checkout, we manage pricing, guest messages, cleaning and maintenance. Your monthly statement brings bookings, costs and payouts together."
  },
  {
    "id": "service-1",
    "title": "Mid-term Property Management",
    "description": "For guests spending a few months in Budapest, we coordinate furnished stays, utilities, move-in and ongoing support. Owners have one point of contact between tenancies."
  },
  {
    "id": "service-2",
    "title": "Long-term Property Management",
    "description": "We handle day-to-day tenant communication, rent tracking, inspections and repairs, and keep owners informed throughout the tenancy."
  },
  {
    "id": "service-3",
    "title": "Leasing & Tenant Placement",
    "description": "We prepare the listing, arrange viewings, review applications with you and coordinate the lease and handover. You choose the tenant."
  },
  {
    "id": "service-4",
    "title": "Accommodation & Hotel Classification",
    "description": "We help accommodation providers prepare for Hungary’s classification process, from reviewing the criteria and gathering documents to preparing the property for inspection."
  }
];

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function readImagePath(value: unknown, slot: ImageSlot) {
  const pattern = new RegExp(`^${slot}/[0-9a-f-]{36}\\.(jpg|png|webp|avif)$`);
  return typeof value === "string" && pattern.test(value) ? value : "";
}

export function readSiteContent(raw?: unknown): SiteContent {
  const saved = asRecord(raw);
  const savedCopy = asRecord(saved.copy);
  const copy = Object.fromEntries(
    Object.entries(copyFields).map(([group, fields]) => {
      const values = asRecord(savedCopy[group]);
      return [group, Object.fromEntries(Object.entries(fields).map(([key, [, fallback]]) => {
        const value = values[key];
        return [key, typeof value === "string" ? value : fallback];
      }))];
    }),
  ) as SiteCopy;
  const images = asRecord(saved.images);
  const services = Array.isArray(saved.services)
    ? saved.services.flatMap((item: unknown) => {
        const service = asRecord(item);
        const { id, title, description } = service;
        return typeof id === "string" && typeof title === "string" && typeof description === "string"
          ? [{ id, title, description }]
          : [];
      })
    : defaultServices;

  return {
    copy,
    services,
    images: { logo: readImagePath(images.logo, "logo"), hero: readImagePath(images.hero, "hero") },
  };
}

export function siteImageSrc(content: SiteContent, slot: ImageSlot) {
  const path = readImagePath(content.images[slot], slot);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  return path && url
    ? `${url}/storage/v1/object/public/${mediaBucket}/${path}`
    : (slot === "logo" ? "/neo-logo.png" : "/neo-hero.jpg");
}
