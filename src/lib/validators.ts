import { COPY_STATUSES, LISTING_STATUSES, PROPERTY_TYPES } from "@/lib/constants";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LOCAL_PATH = /^\/(?:media|uploads)\/[A-Za-z0-9._/-]+$/;
const HTTP_URL = /^https:\/\/[^\s]+$/;

export function textValue(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function isOneOf<T extends string>(value: string, options: readonly T[]): value is T {
  return (options as readonly string[]).includes(value);
}

export function safeNext(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("\n") || value.includes("\r")) {
    return "/dashboard";
  }
  return value.slice(0, 200);
}

export function safeReturn(value: string, fallback: string) {
  if (!value.startsWith("/my-listings") && !value.startsWith("/admin") && value !== "/dashboard") return fallback;
  if (value.startsWith("//") || value.includes("\\") || value.includes("\n")) return fallback;
  return value.slice(0, 240);
}

export function validateEmail(email: string) {
  if (!EMAIL.test(email) || email.length > 120) return "email";
  return null;
}

export function validatePassword(password: string) {
  if (password.length < 8 || password.length > 72) return "password";
  return null;
}

export function validatePersonName(name: string) {
  if (name.length < 2 || name.length > 80) return "name";
  return null;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function landingPath(role: string, nextPath: string) {
  if (role === "USER") {
    return nextPath.startsWith("/admin") ? "/dashboard" : nextPath;
  }
  if (nextPath === "/dashboard" || nextPath === "/login" || nextPath === "/register") return "/admin";
  return nextPath;
}

export type ListingInput = {
  address: string;
  city: string;
  state: string;
  postalCode: string;
  priceCents: number;
  beds: number;
  baths: number;
  sqft: number;
  propertyType: string;
  status: string;
  neighborhood: string;
  highlights: string;
};

export function parseListingInput(formData: FormData): { ok: true; data: ListingInput } | { ok: false; error: string } {
  const address = textValue(formData.get("address"));
  const city = textValue(formData.get("city"));
  const state = textValue(formData.get("state")).toUpperCase();
  const postalCode = textValue(formData.get("postalCode"));
  const neighborhood = textValue(formData.get("neighborhood"));
  const highlights = textValue(formData.get("highlights"));
  const propertyType = textValue(formData.get("propertyType"));
  const status = textValue(formData.get("status"));
  const priceRaw = textValue(formData.get("price"));
  const bedsRaw = textValue(formData.get("beds"));
  const bathsRaw = textValue(formData.get("baths"));
  const sqftRaw = textValue(formData.get("sqft"));

  if (address.length < 4 || address.length > 120) return { ok: false, error: "address" };
  if (city.length < 2 || city.length > 80) return { ok: false, error: "city" };
  if (state && !/^[A-Z]{2}$/.test(state)) return { ok: false, error: "state" };
  if (postalCode && !/^[A-Za-z0-9 -]{3,12}$/.test(postalCode)) return { ok: false, error: "postal" };
  if (neighborhood.length < 2 || neighborhood.length > 80) return { ok: false, error: "neighborhood" };
  if (highlights.length > 2000) return { ok: false, error: "highlights" };
  if (!isOneOf(propertyType, PROPERTY_TYPES)) return { ok: false, error: "type" };
  if (!isOneOf(status, LISTING_STATUSES)) return { ok: false, error: "status" };

  if (!/^\d+(\.\d{1,2})?$/.test(priceRaw)) return { ok: false, error: "price" };
  const [dollars, fraction = ""] = priceRaw.split(".");
  const priceCents = Number(dollars) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isInteger(priceCents) || priceCents < 1_000_000 || priceCents > 2_000_000_000) {
    return { ok: false, error: "price" };
  }

  if (!/^\d+$/.test(bedsRaw)) return { ok: false, error: "beds" };
  const beds = Number(bedsRaw);
  if (beds < 0 || beds > 12) return { ok: false, error: "beds" };

  if (!/^\d+(\.5|\.0)?$/.test(bathsRaw)) return { ok: false, error: "baths" };
  const baths = Number(bathsRaw);
  if (baths < 0.5 || baths > 12) return { ok: false, error: "baths" };

  if (!/^\d+$/.test(sqftRaw)) return { ok: false, error: "sqft" };
  const sqft = Number(sqftRaw);
  if (sqft < 200 || sqft > 20000) return { ok: false, error: "sqft" };

  return {
    ok: true,
    data: { address, city, state, postalCode, priceCents, beds, baths, sqft, propertyType, status, neighborhood, highlights },
  };
}

export function parsePhotoInput(formData: FormData) {
  const room = textValue(formData.get("room"));
  const caption = textValue(formData.get("caption"));
  const path = textValue(formData.get("path"));
  const sortRaw = textValue(formData.get("sortOrder")) || "0";
  if (room.length < 2 || room.length > 40) return { ok: false as const, error: "room" };
  if (caption.length < 8 || caption.length > 240) return { ok: false as const, error: "caption" };
  if (path.length > 240 || (!LOCAL_PATH.test(path) && !HTTP_URL.test(path))) {
    return { ok: false as const, error: "path" };
  }
  if (!/^\d+$/.test(sortRaw)) return { ok: false as const, error: "sort" };
  const sortOrder = Number(sortRaw);
  if (sortOrder < 0 || sortOrder > 999) return { ok: false as const, error: "sort" };
  return { ok: true as const, data: { room, caption, path, sortOrder } };
}

export function parseOpenHouseInput(formData: FormData) {
  const startRaw = textValue(formData.get("start"));
  const endRaw = textValue(formData.get("end"));
  const note = textValue(formData.get("note"));
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(startRaw) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(endRaw)) {
    return { ok: false as const, error: "when" };
  }
  const start = new Date(`${startRaw}:00.000Z`);
  const end = new Date(`${endRaw}:00.000Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return { ok: false as const, error: "when" };
  const min = Date.parse("2020-01-01T00:00:00.000Z");
  const max = Date.parse("2035-12-31T23:59:00.000Z");
  if (start.getTime() < min || end.getTime() > max) return { ok: false as const, error: "when" };
  if (end.getTime() <= start.getTime()) return { ok: false as const, error: "when-order" };
  if (end.getTime() - start.getTime() > 12 * 60 * 60 * 1000) return { ok: false as const, error: "when-long" };
  if (note.length > 240) return { ok: false as const, error: "note" };
  return { ok: true as const, data: { start, end, note } };
}

export function parseCopyInput(formData: FormData) {
  const headline = textValue(formData.get("headline"));
  const body = textValue(formData.get("body"));
  const status = textValue(formData.get("status"));
  if (headline.length < 8 || headline.length > 140) return { ok: false as const, error: "headline" };
  if (body.length < 40 || body.length > 6000) return { ok: false as const, error: "body" };
  if (status && !isOneOf(status, COPY_STATUSES)) return { ok: false as const, error: "status" };
  return { ok: true as const, data: { headline, body } };
}

export function splitHighlights(value: string) {
  return value
    .split(/\r?\n|[,;]+/)
    .map((item) => item.trim().replace(/\.$/, ""))
    .filter((item) => item.length > 0)
    .slice(0, 12);
}
