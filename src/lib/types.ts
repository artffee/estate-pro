export type PlanId = "FREE" | "STARTER" | "PRO" | "AGENCY";

export interface PlanLimits {
  monthlyPortfolios: number; // -1 = unlimited
  formats: number;
  templates: number;
  vision: boolean;
  zillowLookup: boolean;
  pdfExport: boolean;
  socialExport: boolean;
  emailDelivery: boolean;
  qrCode: boolean;
  history: boolean;
  newsHub: boolean;
  teamSeats: number;
  priceMonthly: number;
}

export const PLAN_LIMITS: Record<PlanId, PlanLimits> = {
  FREE: {
    monthlyPortfolios: 3,
    formats: 2,
    templates: 3,
    vision: false,
    zillowLookup: false,
    pdfExport: false,
    socialExport: false,
    emailDelivery: true,
    qrCode: true,
    history: true,
    newsHub: true,
    teamSeats: 1,
    priceMonthly: 0,
  },
  STARTER: {
    monthlyPortfolios: 10,
    formats: 2,
    templates: 6,
    vision: false,
    zillowLookup: false,
    pdfExport: true,
    socialExport: false,
    emailDelivery: true,
    qrCode: true,
    history: true,
    newsHub: true,
    teamSeats: 1,
    priceMonthly: 29,
  },
  PRO: {
    monthlyPortfolios: -1,
    formats: 4,
    templates: 15,
    vision: true,
    zillowLookup: true,
    pdfExport: true,
    socialExport: true,
    emailDelivery: true,
    qrCode: true,
    history: true,
    newsHub: true,
    teamSeats: 1,
    priceMonthly: 79,
  },
  AGENCY: {
    monthlyPortfolios: -1,
    formats: 4,
    templates: 15,
    vision: true,
    zillowLookup: true,
    pdfExport: true,
    socialExport: true,
    emailDelivery: true,
    qrCode: true,
    history: true,
    newsHub: true,
    teamSeats: 10,
    priceMonthly: 199,
  },
};

export const STRIPE_PRICE_IDS: Record<Exclude<PlanId, "FREE">, string | undefined> = {
  STARTER: process.env.STRIPE_PRICE_STARTER,
  PRO: process.env.STRIPE_PRICE_PRO,
  AGENCY: process.env.STRIPE_PRICE_AGENCY,
};

export interface PropertyInput {
  address: string;
  price?: string;
  beds?: string;
  baths?: string;
  sqft?: string;
  yearBuilt?: string;
  type?: string;
  features?: string;
}

export interface BrandInput {
  name?: string;
  agency?: string;
  contact?: string;
  color?: string;
}

export interface CopyOutput {
  headline: string;
  subheadline: string;
  pull_quote: string;
  description: string;
  features: string[];
  cta: string;
  tagline: string;
  slide_captions: string[];
}

export interface VisionOutput {
  room_descriptions: string[];
  extracted_features: string[];
  architectural_style: string;
  condition: string;
  highlight: string;
}

export type GenerationMode = "professional" | "magazine" | "multimedia" | "slideshow";
export type GenerationStyle = "luxury" | "minimal" | "editorial" | "bold" | "contemporary";
export type GenerationTone = "luxury" | "professional" | "bold" | "poetic" | "concise";
