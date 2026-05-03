import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { requireUser, enforceFeature } from "@/lib/plan-guard";

export const runtime = "nodejs";
export const maxDuration = 30;

interface NormalizedListing {
  address?: string;
  price?: string;
  type?: string;
  beds?: string;
  baths?: string;
  sqft?: string;
  year?: string;
  features?: string;
  hero?: string;
}

function fmtPrice(n: unknown): string | undefined {
  const num = typeof n === "number" ? n : Number(String(n).replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(num) || num <= 0) return undefined;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(num);
}

function normalizeZillow(raw: any): NormalizedListing {
  const addr =
    raw?.streetAddress ||
    raw?.address?.streetAddress ||
    [raw?.addr?.street, raw?.addr?.city, raw?.addr?.state, raw?.addr?.zip].filter(Boolean).join(", ");
  const home: Record<string, string> = {
    SINGLE_FAMILY: "Single Family Home",
    CONDO: "Condominium",
    TOWNHOUSE: "Townhouse",
    MULTI_FAMILY: "Multi-Family",
    APARTMENT: "Apartment",
    LOT: "Land",
    MOBILE: "Mobile Home",
  };
  const type = home[raw?.homeType] ?? raw?.homeType ?? "Residence";
  const features: string[] = [];
  if (Array.isArray(raw?.atAGlanceFacts)) {
    for (const f of raw.atAGlanceFacts.slice(0, 8)) {
      if (f?.factLabel && f?.factValue) features.push(`${f.factLabel}: ${f.factValue}`);
    }
  }
  return {
    address: addr,
    price: fmtPrice(raw?.price ?? raw?.listPrice),
    type,
    beds: raw?.bedrooms != null ? String(raw.bedrooms) : raw?.beds ? String(raw.beds) : undefined,
    baths: raw?.bathrooms != null ? String(raw.bathrooms) : raw?.baths ? String(raw.baths) : undefined,
    sqft: raw?.livingArea ? `${Number(raw.livingArea).toLocaleString()} sqft` : undefined,
    year: raw?.yearBuilt ? String(raw.yearBuilt) : undefined,
    features: features.join("\n") || undefined,
    hero: raw?.imgSrc ?? undefined,
  };
}

async function lookupZillow(address: string): Promise<NormalizedListing> {
  if (!process.env.RAPIDAPI_KEY) {
    throw new Error("Zillow lookup requires RAPIDAPI_KEY (Pro plan)");
  }
  const headers = {
    "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
    "X-RapidAPI-Host": "zillow56.p.rapidapi.com",
  };

  const search = await fetch(
    `https://zillow56.p.rapidapi.com/search?location=${encodeURIComponent(address)}`,
    { headers, next: { revalidate: 3600 } },
  );
  if (!search.ok) throw new Error(`Zillow search failed (${search.status})`);
  const sJson = await search.json();
  const zpid: string | undefined =
    sJson?.results?.[0]?.zpid ?? sJson?.props?.[0]?.zpid;
  if (!zpid) throw new Error("Address not found on Zillow.");

  const detail = await fetch(`https://zillow56.p.rapidapi.com/property?zpid=${zpid}`, {
    headers,
    next: { revalidate: 3600 },
  });
  if (!detail.ok) throw new Error(`Zillow property fetch failed (${detail.status})`);
  const dJson = await detail.json();
  return normalizeZillow(dJson);
}

async function scrapeUrl(url: string): Promise<NormalizedListing> {
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 EstateProBot/1.0" },
  });
  if (!res.ok) throw new Error(`Failed to fetch URL (${res.status})`);
  const html = await res.text();
  const $ = cheerio.load(html);

  // Try JSON-LD
  const ld: any[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const j = JSON.parse($(el).contents().text());
      Array.isArray(j) ? ld.push(...j) : ld.push(j);
    } catch {}
  });
  const product = ld.find((x) => x?.["@type"] === "Product" || x?.["@type"] === "Residence" || x?.["@type"] === "RealEstateListing");

  return {
    address:
      product?.address?.streetAddress ||
      $('meta[property="og:title"]').attr("content") ||
      undefined,
    price: fmtPrice(product?.offers?.price ?? product?.price),
    type: product?.["@type"] ?? "Residence",
    beds: product?.numberOfRooms ? String(product.numberOfRooms) : undefined,
    sqft: product?.floorSize?.value ? `${product.floorSize.value} sqft` : undefined,
    hero: $('meta[property="og:image"]').attr("content") ?? undefined,
    features: product?.description ?? undefined,
  };
}

export async function POST(req: NextRequest) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const blocked = await enforceFeature(guard.user, "zillowLookup");
  if (blocked) return blocked;

  const body = await req.json().catch(() => null);
  if (!body?.address && !body?.url) {
    return NextResponse.json({ error: "Provide address or url." }, { status: 400 });
  }

  try {
    const data = body.url ? await scrapeUrl(body.url) : await lookupZillow(body.address);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lookup failed" },
      { status: 502 },
    );
  }
}
