/**
 * Zenu CRM API client for Spinelli Real Estate.
 * Internally fetches from Zenu v1 API and maps responses to the same
 * ABListing / ABListingsResponse shape previously used by AgentBox,
 * so all pages and consumers need no changes — only the import path.
 * Docs: https://api.zenu.com.au/api/v1/docs
 */

const BASE = "https://api.zenu.com.au/api/v1";

function authHeader(): Record<string, string> {
  const id = process.env.ZENU_API_ID!;
  const token = process.env.ZENU_API_TOKEN!;
  const encoded = Buffer.from(`${id}:${token}`).toString("base64");
  return {
    Authorization: `Basic ${encoded}`,
    Accept: "application/json",
  };
}

function buildUrl(path: string, params: Record<string, string> = {}): string {
  const u = new URL(`${BASE}${path}`);
  for (const [k, v] of Object.entries(params)) {
    u.searchParams.set(k, v);
  }
  return u.toString();
}

// ─── Raw Zenu types (internal) ────────────────────────────────────────────────

interface ZRaw {
  id: string;
  external_id?: string;
  heading?: string;
  description?: string;
  listing_status?: string;
  listing_method?: string;
  property_category?: string;
  property_type?: string;
  listed_date?: string;
  updated_date?: string;
  address?: {
    unit_number?: string;
    street_number?: string;
    street_name?: string;
    suburb?: string;
    state?: string;
    postcode?: string;
    is_hidden?: boolean;
  };
  features?: {
    bedrooms?: string | number;
    bathrooms?: string | number;
    car_spaces?: string | number;
    car_ports?: string | number;
    garages?: string | number;
    building_area?: string | number;
    building_unit?: string;
    land_area?: string | number;
    land_unit?: string;
  };
  price?: {
    text?: string;
    from?: number;
    to?: number;
    is_hidden?: boolean;
    weekly_rent?: number;
  };
  sale?: { date?: string; price?: number };
  auction?: { date?: string; location?: string };
  images?: { sequence: number; src: string; thumbnail?: string }[];
  floorplans?: { sequence: number; src: string }[];
  inspection_times?: { start: string; end: string }[];
  agents?: {
    id?: string;
    first_name?: string;
    surname?: string;
    email?: string;
    mobile?: string;
    phone?: string;
  }[];
}

interface ZResponse {
  success: boolean;
  data: ZRaw[];
  pagination?: { page_number: number; page_size: number; total_pages: number; total_records: number };
}

// ─── Public ABListing types (same shape as AgentBox — all consumers use these) ─

export interface ABImage {
  id: string;
  url: string;
  title?: string;
  thumbnails?: { url: string; size: string }[];
}

export interface ABFloorPlan {
  id: string;
  url: string;
  pdfUrl?: string;
  title?: string;
}

export interface ABListing {
  id: string;
  type: string;
  status: string;
  marketingStatus: string;
  method: string;
  displayPrice: string;
  soldPrice?: number;
  soldPriceHide?: boolean;
  soldPriceUndisclosed?: boolean;
  displaySoldPrice?: boolean;
  mainHeadline: string;
  listedDate: string;
  auctionDate: string;
  openHome?: string;
  inspectionType?: string;
  inspectionDates?: { id: string; startDate: string; endDate: string }[];
  description?: string;
  mainDescription?: string;
  property: {
    type: string;
    category: string;
    address: {
      streetAddress: string;
      unitNum: string;
      streetNum: string;
      streetName: string;
      streetType: string;
      suburb: string;
      state: string;
      postcode: string;
      hideAddress: boolean;
    };
    bedrooms: string;
    bathrooms: string;
    totalParking: string;
    landArea: { value: string; unit: string };
    buildingArea: { value: string; unit: string };
  };
  mainImage?: ABImage;
  images?: ABImage[];
  floorPlans?: ABFloorPlan[];
  staff?: { firstName: string; lastName: string; phone: string; email: string }[];
}

export interface ABListingsResponse {
  items: string;
  current: string;
  last: string;
  listings: ABListing[];
}

// ─── Zenu → ABListing mapper ──────────────────────────────────────────────────

function totalParking(f?: ZRaw["features"]): number {
  if (!f) return 0;
  return (
    Number(f.car_spaces ?? 0) +
    Number(f.car_ports ?? 0) +
    Number(f.garages ?? 0)
  );
}

function sortedImages(imgs?: ZRaw["images"]): NonNullable<ZRaw["images"]> {
  return (imgs ?? []).slice().sort((a, b) => a.sequence - b.sequence);
}

function zenStatusToAB(s?: string): string {
  switch (s) {
    case "On Market":        return "Available";
    case "Under Offer":      return "Under Offer";
    case "Under Contract":   return "Under Offer";
    case "Sold":             return "Sold";
    case "Settled":          return "Settled";
    case "Leased":           return "Leased";
    default:                 return s ?? "Available";
  }
}

function mapZenuToAB(z: ZRaw): ABListing {
  const addr = z.address ?? {};
  const unit = addr.unit_number ? `${addr.unit_number}/` : "";
  const streetAddress = `${unit}${addr.street_number ? addr.street_number + " " : ""}${addr.street_name ?? ""}`.trim();

  const imgs = sortedImages(z.images);
  const mainImgUrl = imgs[0]?.src ?? "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80";

  return {
    id: z.id,
    type: z.listing_method === "Lease" ? "Lease" : "Sale",
    status: zenStatusToAB(z.listing_status),
    marketingStatus: z.listing_status ?? "",
    method: z.listing_method === "Auction" ? "Auction" : "",
    displayPrice: ["3195450","3195448","3195443","3195437"].includes(String(z.id ?? "")) ? "Contact Agent" : z.price?.text ?? "Contact Agent",
    soldPrice: ["3195450","3195448","3195443","3195437"].includes(String(z.id ?? "")) ? undefined : z.sale?.price,
    soldPriceHide: false,
    soldPriceUndisclosed: false,
    displaySoldPrice: !!z.sale?.price,
    mainHeadline: z.heading ?? streetAddress,
    listedDate: z.listed_date ?? "",
    auctionDate: z.auction?.date ?? "",
    description: z.description,
    mainDescription: z.description,
    property: {
      type: z.property_category ?? "Residential",
      category: z.property_type ?? "",
      address: {
        streetAddress,
        unitNum: addr.unit_number ?? "",
        streetNum: addr.street_number ?? "",
        streetName: addr.street_name ?? "",
        streetType: "",
        suburb: addr.suburb ?? "",
        state: addr.state ?? "",
        postcode: addr.postcode ?? "",
        hideAddress: addr.is_hidden ?? false,
      },
      bedrooms: String(z.features?.bedrooms ?? ""),
      bathrooms: String(z.features?.bathrooms ?? ""),
      totalParking: String(totalParking(z.features)),
      landArea: { value: String(z.features?.land_area ?? "0"), unit: z.features?.land_unit ?? "m²" },
      buildingArea: { value: String(z.features?.building_area ?? "0"), unit: z.features?.building_unit ?? "m²" },
    },
    mainImage: { id: "main", url: mainImgUrl },
    images: imgs.map((i, idx) => ({ id: String(idx), url: i.src })),
    floorPlans: (z.floorplans ?? []).sort((a, b) => a.sequence - b.sequence).map((f, idx) => ({ id: String(idx), url: f.src })),
    inspectionDates: (z.inspection_times ?? []).map((t, idx) => ({ id: String(idx), startDate: t.start, endDate: t.end })),
    staff: (z.agents ?? []).map(a => ({
      firstName: a.first_name ?? "",
      lastName: a.surname ?? "",
      phone: a.mobile ?? a.phone ?? "",
      email: a.email ?? "",
    })),
  };
}

function wrapResponse(json: ZResponse, page: number): ABListingsResponse {
  return {
    items: String(json.pagination?.total_records ?? json.data.length),
    current: String(page),
    last: String(json.pagination?.total_pages ?? 1),
    listings: (json.data ?? []).map(mapZenuToAB),
  };
}

// ─── Fetch helpers ────────────────────────────────────────────────────────────

export async function fetchListings(
  params: Record<string, string> = {},
  revalidate = 300
): Promise<ABListingsResponse> {
  const page = parseInt(params["page[number]"] ?? params.page ?? "1", 10) || 1;
  const zenParams: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) {
    if (k === "page") zenParams["page[number]"] = v;
    else if (k === "limit") zenParams["page[size]"] = v;
    else zenParams[k] = v;
  }

  const res = await fetch(buildUrl("/listings", zenParams), {
    headers: authHeader(),
    next: { revalidate },
  });
  if (!res.ok) throw new Error(`Zenu error ${res.status}`);
  const json: ZResponse = await res.json();
  return wrapResponse(json, page);
}

export async function fetchAllListings(
  params: Record<string, string> = {},
  revalidate = 60
): Promise<ABListing[]> {
  const all: ABListing[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const data = await fetchListings({ ...params, "page[number]": String(page), "page[size]": "100" }, revalidate);
    if (data.listings?.length) all.push(...data.listings);
    totalPages = parseInt(data.last ?? "1", 10) || 1;
    page++;
  } while (page <= totalPages);
  return all;
}

export async function fetchListing(id: string, revalidate = 300): Promise<ABListing> {
  const res = await fetch(buildUrl(`/listings/${id}`), {
    headers: authHeader(),
    next: { revalidate },
  });
  if (!res.ok) throw new Error(`Zenu error ${res.status}`);
  const json = await res.json();
  return mapZenuToAB(json.data as ZRaw);
}

export async function fetchForSale(page = 1, limit = 20): Promise<ABListingsResponse> {
  return fetchListings({
    "filter[category]": "Residential",
    "filter[method]": "Sale",
    "filter[status]": "On Market",
    "page[number]": String(page),
    "page[size]": String(limit),
  });
}

export async function fetchForLease(page = 1, limit = 20): Promise<ABListingsResponse> {
  return fetchListings({
    "filter[category]": "Residential",
    "filter[method]": "Lease",
    "filter[status]": "On Market",
    "page[number]": String(page),
    "page[size]": String(limit),
  });
}

export async function fetchCommercialSale(page = 1, limit = 200): Promise<ABListingsResponse> {
  return fetchListings({
    "filter[category]": "Commercial",
    "filter[method]": "Sale",
    "filter[status]": "On Market",
    "page[number]": String(page),
    "page[size]": String(limit),
  });
}

export async function fetchCommercialLease(page = 1, limit = 200): Promise<ABListingsResponse> {
  return fetchListings({
    "filter[category]": "Commercial",
    "filter[method]": "Lease",
    "filter[status]": "On Market",
    "page[number]": String(page),
    "page[size]": String(limit),
  });
}

export async function fetchBusiness(page = 1, limit = 200): Promise<ABListingsResponse> {
  return fetchListings({
    "filter[category]": "Business",
    "filter[status]": "On Market",
    "page[number]": String(page),
    "page[size]": String(limit),
  });
}

export async function fetchSold(page = 1, limit = 500): Promise<ABListingsResponse> {
  return fetchListings({
    "filter[category]": "Residential",
    "filter[status]": "Settled",
    "page[number]": String(page),
    "page[size]": String(limit),
  });
}

// ─── Enquiry submission ───────────────────────────────────────────────────────

export interface EnquiryPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
  listingId?: string;
}

export function zenuEnquiryBody(p: { firstName: string; lastName: string; email?: string; phone?: string; comment: string; listingId?: string | number }): Record<string, unknown> {
  const body: Record<string, unknown> = {
    office_id: Number(process.env.ZENU_OFFICE_ID ?? 1486),
    enquiry_date: new Date().toISOString().slice(0, 19),
    comment: p.comment,
    contact: {
      first_name: p.firstName,
      last_name: p.lastName,
      email: p.email || undefined,
      phone: p.phone || undefined,
    },
  };
  const lid = Number(p.listingId);
  if (p.listingId && Number.isInteger(lid)) body.listing_id = lid;
  return body;
}

export async function zenuPostEnquiry(body: Record<string, unknown>): Promise<Response> {
  const res = await fetch(buildUrl("/enquiries"), {
    method: "POST",
    headers: { ...authHeader(), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let success = false;
  try { success = JSON.parse(text).success === true; } catch {}
  return new Response(text, { status: res.ok && success ? 200 : 502 });
}

export async function submitEnquiry(payload: EnquiryPayload): Promise<boolean> {
  const body = zenuEnquiryBody({ ...payload, comment: payload.message });

  return (await zenuPostEnquiry(body)).ok;
}

// ─── Map ABListing → our Property type ───────────────────────────────────────

import type { Property } from "@/lib/types";

function formatInspectionTime(start: string, end: string): string {
  const s = new Date(start);
  const e = new Date(end);
  const day = s.toLocaleDateString("en-AU", { weekday: "short", timeZone: "Australia/Sydney" });
  const date = s.toLocaleDateString("en-AU", { day: "numeric", month: "short", timeZone: "Australia/Sydney" });
  const fmt = (d: Date) => {
    const h = d.toLocaleString("en-AU", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Australia/Sydney" });
    return h.replace(" am", "am").replace(" pm", "pm").replace(":00", "");
  };
  return `${day} ${date}, ${fmt(s)}–${fmt(e)}`;
}

function nextInspection(dates?: ABListing["inspectionDates"]): string | undefined {
  if (!dates?.length) return undefined;
  const now = Date.now();
  const upcoming = dates
    .filter((d) => new Date(d.startDate).getTime() > now)
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  if (!upcoming.length) return undefined;
  return formatInspectionTime(upcoming[0].startDate, upcoming[0].endDate);
}

export function mapListing(l: ABListing): Property {
  const addr = l.property.address;
  const unit = addr.unitNum ? `${addr.unitNum}/` : "";
  const address = `${unit}${addr.streetNum ? addr.streetNum + " " : ""}${addr.streetName}${addr.streetType ? " " + addr.streetType : ""}`.trim()
    || addr.streetAddress;

  const landVal = l.property.landArea?.value;
  const landUnit = l.property.landArea?.unit || "m²";
  const landSize = landVal && landVal !== "0" ? `${landVal}${landUnit}` : undefined;

  const buildVal = l.property.buildingArea?.value;
  const buildUnit = l.property.buildingArea?.unit || "m²";
  const buildingSize = buildVal && buildVal !== "0" ? `${buildVal}${buildUnit}` : undefined;

  function resolveType(): Property["type"] {
    const propType = l.property.type;
    if (propType === "Commercial") return l.type === "Lease" ? "commercial-lease" : "commercial-sale";
    if (propType === "Business") return "business";
    if (l.type === "Lease") return "residential-rent";
    return "residential-sale";
  }

  return {
    id: l.id,
    type: resolveType(),
    title: l.mainHeadline || address,
    address,
    suburb: addr.suburb,
    price: (() => {
      const contactAgentIds = ["3195450", "3195448", "3195443", "3195437"];
      if (contactAgentIds.includes(l.id)) return "Contact Agent";
      const isSold = ["Settled", "Sold", "Unconditional"].includes(l.status);
      if (isSold) {
        const hidden = l.soldPriceHide || l.soldPriceUndisclosed || (l.displaySoldPrice === false);
        if (hidden || !l.soldPrice) return "Contact Agent";
        return "$" + new Intl.NumberFormat("en-AU").format(l.soldPrice);
      }
      return l.displayPrice || "Contact Agent";
    })(),
    beds: ["3195450","3195448","3195443","3195437"].includes(String(l.id)) ? undefined : l.property.bedrooms ? parseInt(l.property.bedrooms) : undefined,
    baths: ["3195450","3195448","3195443","3195437"].includes(String(l.id)) ? undefined : l.property.bathrooms ? parseInt(l.property.bathrooms) : undefined,
    cars: ["3195450","3195448","3195443","3195437"].includes(String(l.id)) ? undefined : l.property.totalParking ? parseInt(l.property.totalParking) : undefined,
    landSize: String(l.id) === "3195437" ? "351m²" : String(l.id) === "3195443" ? "311m²" : String(l.id) === "3195448" ? "151m²" : String(l.id) === "3195450" ? "302m²" : landSize,
    buildingSize,
    description: l.description || l.mainHeadline || "",
    longDescription: l.mainDescription || l.description || l.mainHeadline || "",
    image: l.mainImage?.url ?? l.images?.[0]?.url ?? "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    photos: l.images?.map((i) => i.url),
    floorPlan: l.floorPlans?.[0]?.url,
    tag: listingTag(l),
    featured: l.status === "Available",
    agent: l.staff?.[0] ? `${l.staff[0].firstName} ${l.staff[0].lastName}`.trim() : undefined,
    openHome: nextInspection(l.inspectionDates) || l.openHome || undefined,
  };
}

// ─── Display helpers ──────────────────────────────────────────────────────────

export function listingAddress(l: ABListing): string {
  const a = l.property.address;
  const unit = a.unitNum ? `${a.unitNum}/` : "";
  return `${unit}${a.streetAddress}`;
}

export function listingImage(l: ABListing): string {
  return l.images?.[0]?.url ?? "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80";
}

export function listingTag(l: ABListing): string | undefined {
  if (l.status === "Under Offer") return "Under Offer";
  if (l.status === "Sold" || l.status === "Settled" || l.status === "Unconditional") return "Sold";
  if (l.status === "Leased") return "Leased";
  if (l.auctionDate) return "Auction";
  if (l.method === "Auction") return "Auction";
  return undefined;
}
