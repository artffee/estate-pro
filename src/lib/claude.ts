import Anthropic from "@anthropic-ai/sdk";
import type {
  BrandInput,
  CopyOutput,
  GenerationMode,
  GenerationStyle,
  GenerationTone,
  PropertyInput,
  VisionOutput,
} from "./types";

const MODEL = "claude-sonnet-4-5";

let _client: Anthropic | null = null;
function client() {
  if (!_client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error("ANTHROPIC_API_KEY is not configured");
    }
    _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return _client;
}

export function fallbackCopy(property: PropertyInput, brand: BrandInput): CopyOutput {
  const addressLine = property.address || "A distinguished home";
  return {
    headline: addressLine,
    subheadline: property.price
      ? `Offered at ${property.price}`
      : "Available for private viewing",
    pull_quote:
      "Spaces that move slowly. Light that does the talking. A home with the kind of stillness most addresses have lost.",
    description:
      "An understated residence presented with care. Generous proportions, considered finishes, and an address that holds its own — exactly the sort of home that rewards a second viewing.",
    features: [
      property.beds ? `${property.beds} bedrooms` : "Generous primary suite",
      property.baths ? `${property.baths} bathrooms` : "Spa-style bathrooms",
      property.sqft ? `${property.sqft}` : "Bright open living spaces",
      property.yearBuilt ? `Built ${property.yearBuilt}` : "Considered architecture",
      "Private outdoor area",
      "Premium finishes throughout",
    ],
    cta: "Request a private viewing",
    tagline: brand.agency ? `Presented by ${brand.agency}` : "Presented privately",
    slide_captions: [
      "Approach",
      "Living",
      "Kitchen",
      "Primary suite",
      "Outdoor",
    ],
  };
}

function safeJson<T>(text: string): T | null {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]) as T;
  } catch {
    return null;
  }
}

export async function analyzeImages(
  images: string[],
): Promise<VisionOutput | null> {
  if (!process.env.ANTHROPIC_API_KEY || !images.length) return null;

  const limit = Math.min(images.length, 4);
  const content: Array<
    | { type: "text"; text: string }
    | {
        type: "image";
        source: {
          type: "base64";
          media_type: "image/jpeg" | "image/png" | "image/webp" | "image/gif";
          data: string;
        };
      }
  > = [];

  for (let i = 0; i < limit; i++) {
    const raw = images[i];
    const match = raw.match(/^data:(image\/[a-z]+);base64,(.*)$/);
    if (!match) continue;
    content.push({
      type: "image",
      source: {
        type: "base64",
        media_type: match[1] as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
        data: match[2],
      },
    });
    content.push({ type: "text", text: `Image ${i + 1} of ${limit}.` });
  }

  content.push({
    type: "text",
    text: `You are a senior real-estate photo analyst. Look at the images and reply with ONLY this JSON:
{
  "room_descriptions": ["one short sentence per image"],
  "extracted_features": ["short feature phrases, max 8"],
  "architectural_style": "one short phrase",
  "condition": "one short phrase",
  "highlight": "one short, evocative sentence about the standout feature"
}
No prose. JSON only.`,
  });

  try {
    const res = await client().messages.create({
      model: MODEL,
      max_tokens: 800,
      messages: [{ role: "user", content }],
    });
    const text = res.content.find((b) => b.type === "text");
    if (text?.type !== "text") return null;
    return safeJson<VisionOutput>(text.text);
  } catch (err) {
    console.error("[vision] failed:", err);
    return null;
  }
}

export async function generateCopy(
  property: PropertyInput,
  brand: BrandInput,
  vision: VisionOutput | null,
  opts: {
    mode: GenerationMode;
    style: GenerationStyle;
    tone: GenerationTone;
  },
): Promise<CopyOutput> {
  if (!process.env.ANTHROPIC_API_KEY) return fallbackCopy(property, brand);

  const visionBlock = vision
    ? `Visual analysis:
- Style: ${vision.architectural_style}
- Condition: ${vision.condition}
- Highlight: ${vision.highlight}
- Features observed: ${vision.extracted_features.join(", ")}
- Rooms: ${vision.room_descriptions.join(" | ")}`
    : "No visual analysis available — write from property data only.";

  const prompt = `You are a senior real-estate copywriter.

PROPERTY
Address: ${property.address}
Price: ${property.price || "On request"}
Beds: ${property.beds || "—"} | Baths: ${property.baths || "—"} | Sqft: ${property.sqft || "—"} | Built: ${property.yearBuilt || "—"}
Type: ${property.type || "Residence"}
Notes: ${property.features || "—"}

BRAND
Agent: ${brand.name || "—"} | Agency: ${brand.agency || "—"}

${visionBlock}

VOICE
Mode: ${opts.mode} | Style: ${opts.style} | Tone: ${opts.tone}

Write copy that feels editorial, never salesy. Reply with ONLY this JSON:
{
  "headline": "evocative, 4-9 words",
  "subheadline": "one supportive sentence",
  "pull_quote": "one short, quotable line — 12-22 words",
  "description": "2 short paragraphs, ~80 words total",
  "features": ["6 short, specific phrases"],
  "cta": "short call to action, 3-5 words",
  "tagline": "presenter line, 4-8 words",
  "slide_captions": ["5 short captions for hero photos"]
}
No prose outside the JSON.`;

  try {
    const res = await client().messages.create({
      model: MODEL,
      max_tokens: 1200,
      messages: [{ role: "user", content: prompt }],
    });
    const text = res.content.find((b) => b.type === "text");
    if (text?.type !== "text") return fallbackCopy(property, brand);
    const parsed = safeJson<CopyOutput>(text.text);
    return parsed ?? fallbackCopy(property, brand);
  } catch (err) {
    console.error("[copy] failed:", err);
    return fallbackCopy(property, brand);
  }
}

export async function summarizeArticle(
  title: string,
  desc: string,
): Promise<string> {
  if (!process.env.ANTHROPIC_API_KEY) return desc.slice(0, 240);
  try {
    const res = await client().messages.create({
      model: MODEL,
      max_tokens: 220,
      messages: [
        {
          role: "user",
          content: `Summarize for a busy real-estate agent. 2-3 sentences. Plain language.

TITLE: ${title}
DESC: ${desc}`,
        },
      ],
    });
    const text = res.content.find((b) => b.type === "text");
    return text?.type === "text" ? text.text.trim() : desc.slice(0, 240);
  } catch {
    return desc.slice(0, 240);
  }
}

export async function dailyBriefing(headlines: string[]): Promise<string[]> {
  if (!process.env.ANTHROPIC_API_KEY || !headlines.length) {
    return [
      "Mortgage rates remain a key driver — watch the 10-year treasury.",
      "Inventory is the constraint. Move fast on quality listings.",
      "Buyer hesitation creates negotiating room on aging inventory.",
      "AI-prepared listings consistently sell faster than text-only ones.",
    ];
  }
  try {
    const res = await client().messages.create({
      model: MODEL,
      max_tokens: 600,
      messages: [
        {
          role: "user",
          content: `You are briefing a US real-estate agent. Read these headlines and reply with EXACTLY 4 short, actionable bullets — each starts with a one-word category in [Rates / Inventory / Buyers / PropTech]. No JSON, just 4 lines, one per insight.

HEADLINES:
${headlines.slice(0, 12).map((h, i) => `${i + 1}. ${h}`).join("\n")}`,
        },
      ],
    });
    const text = res.content.find((b) => b.type === "text");
    if (text?.type !== "text") return [];
    return text.text
      .split("\n")
      .map((l) => l.replace(/^[-•\d.\s]+/, "").trim())
      .filter(Boolean)
      .slice(0, 4);
  } catch {
    return [];
  }
}
