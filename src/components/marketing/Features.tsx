import {
  Eye,
  PenLine,
  FileText,
  Mail,
  Share2,
  MapPin,
  Newspaper,
  QrCode,
} from "lucide-react";

const features = [
  {
    icon: Eye,
    title: "Vision AI reads your photos.",
    body: "Up to 4 listing photos go to Claude vision. Out comes architectural style, condition, room descriptions, and a standout highlight.",
  },
  {
    icon: PenLine,
    title: "Editorial copy, not boilerplate.",
    body: "Five voices — luxury, professional, bold, poetic, concise. Headlines, pull quotes, captions, descriptions, all generated from the same context.",
  },
  {
    icon: MapPin,
    title: "Address in, full property out.",
    body: "Type a US address or paste a Zillow / Redfin URL. We pull beds, baths, sqft, year, hero photo. The studio is pre-filled before you blink.",
  },
  {
    icon: FileText,
    title: "Real PDFs, not html2pdf.",
    body: "Server-side Puppeteer renders A4 with full CSS, gradients, and typography preserved. Streamed to Cloudinary CDN.",
  },
  {
    icon: Mail,
    title: "Branded email in one click.",
    body: "Property details, gold CTA, agent card, digital and PDF links. Sent from your domain via Resend.",
  },
  {
    icon: Share2,
    title: "Seven social formats.",
    body: "Square, story, X, Facebook, Pinterest, LinkedIn, print — same copy, right crop, on-brand accent. Export the whole pack at once.",
  },
  {
    icon: Newspaper,
    title: "A market briefing every morning.",
    body: "Six RSS sources — HousingWire, Inman, Redfin, NAR, PropTech, MarketWatch — and a four-bullet daily summary written for agents.",
  },
  {
    icon: QrCode,
    title: "Open-house ready QR codes.",
    body: "Every share token gets a server-rendered, brand-tinted QR. Track scans through the share-page view counter.",
  },
];

export function Features() {
  return (
    <section id="features" className="border-t border-white/[0.06] py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-16 max-w-2xl">
          <p className="label-mono mb-3">Features</p>
          <h2 className="text-4xl font-medium tracking-tight text-neutral-50 md:text-5xl">
            Everything you need to ship a listing.
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-neutral-400">
            Estate Pro isn't a copy generator with a PDF button bolted on. It's an end-to-end
            studio — generation, design, delivery, market intel — built so a listing leaves your
            phone in the morning and lands in the buyer's inbox by lunch.
          </p>
        </div>

        <div className="grid gap-x-12 gap-y-14 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title}>
              <f.icon size={18} strokeWidth={1.5} className="text-neutral-500" />
              <h3 className="mt-5 text-[15px] font-medium text-neutral-100">{f.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-neutral-400">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
