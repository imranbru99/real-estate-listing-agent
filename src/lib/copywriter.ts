import { formatNumber, formatPrice } from "@/lib/format";
import { splitHighlights } from "@/lib/validators";

const WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];

const TYPE_NOTE: Record<string, (neighborhood: string) => string> = {
  "Single family": (neighborhood) =>
    `The house occupies its own lot in ${neighborhood}, with the living space arranged as a single residence rather than a stacked unit.`,
  Condo: (neighborhood) =>
    `The home is a condominium in ${neighborhood}, so the listing counts the interior living area and leaves the building's shared amenities to the highlights.`,
  Townhouse: (neighborhood) =>
    `The residence is a townhouse in ${neighborhood}, with its own entry and a floor plan stacked across more than one level.`,
  Ranch: (neighborhood) =>
    `The ranch plan in ${neighborhood} keeps the bedrooms and the main living rooms on a single level, which is the point of the square footage figure.`,
  Craftsman: (neighborhood) =>
    `The Craftsman in ${neighborhood} is described from its room count and area, not from a style label alone. Porch, trim, and built-ins belong in the highlights when they are actually there.`,
  "Multi-family": (neighborhood) =>
    `This is a multi-family property in ${neighborhood}. The bed and bath counts describe the building as listed, and a buyer should read the highlights for how the units are split.`,
};

export type ListingFacts = {
  address: string;
  city: string;
  state: string;
  priceCents: number;
  beds: number;
  baths: number;
  sqft: number;
  propertyType: string;
  neighborhood: string;
  highlights: string;
};

function word(count: number) {
  return WORDS[count] ?? String(count);
}

function bedsPhrase(beds: number) {
  if (beds === 0) return "a studio layout with no separate bedroom";
  if (beds === 1) return "one bedroom";
  return `${word(beds)} bedrooms`;
}

function bathsPhrase(baths: number) {
  const whole = Math.floor(baths);
  const half = Math.abs(baths - whole - 0.5) < 0.001;
  if (half && whole === 0) return "a half bathroom";
  if (half) return `${word(whole)} and a half bathrooms`;
  if (whole === 1) return "one full bathroom";
  return `${word(whole)} full bathrooms`;
}

function joinAnd(items: string[]) {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function place(city: string, state: string) {
  return state ? `${city}, ${state}` : city;
}

export function writeListingCopy(facts: ListingFacts) {
  const typeLabel = facts.propertyType.toLowerCase();
  const headline =
    facts.beds === 0
      ? `Studio ${typeLabel} in ${facts.neighborhood}`
      : `${facts.beds}-bedroom ${typeLabel} in ${facts.neighborhood}`;

  const where = place(facts.city, facts.state);
  const opening = `${facts.address} in ${facts.neighborhood}, ${where}, offers ${bedsPhrase(facts.beds)}, ${bathsPhrase(facts.baths)}, and ${formatNumber(facts.sqft)} square feet. The asking price is ${formatPrice(facts.priceCents)}.`;

  const typeLine = (TYPE_NOTE[facts.propertyType] ?? TYPE_NOTE["Single family"])(facts.neighborhood);
  const points = splitHighlights(facts.highlights).map((item) => item.charAt(0).toLowerCase() + item.slice(1));
  const highlightLine = points.length
    ? `On the record, the property includes ${joinAnd(points)}.`
    : "No separate highlight list was entered, so this description stays with the bed count, bath count, living area, and neighborhood.";

  const closing = `Buyers comparing homes in ${facts.neighborhood} can line this ${typeLabel} up against others using the same three figures: ${facts.beds === 0 ? "a studio" : bedsPhrase(facts.beds)}, ${bathsPhrase(facts.baths)}, and ${formatNumber(facts.sqft)} square feet in ${where}. The public page repeats those facts and shows room captions beside each photo.`;

  return {
    headline,
    body: [opening, `${typeLine} ${highlightLine}`, closing].join("\n\n"),
  };
}
