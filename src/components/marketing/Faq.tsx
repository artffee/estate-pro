const faqs = [
  {
    q: "Do I need any API keys to try Estate Pro?",
    a: "No. The free tier ships with our generation pipeline. Your photos and copy run through our infrastructure. Bring-your-own-key is on the Q3 roadmap for agencies that want full data isolation.",
  },
  {
    q: "How does Vision AI work?",
    a: "Up to four photos are sent — base64, server-side only — to Claude with vision. The model returns a structured analysis: room descriptions, extracted features, architectural style, condition, and a standout highlight. The Writer agent uses that to ground the copy in what's actually in the photos.",
  },
  {
    q: "Is the PDF a real PDF?",
    a: "Yes. Server-side Puppeteer renders the portfolio HTML as A4 with print backgrounds, fonts loaded, gradients preserved. The buffer streams to Cloudinary; you get a CDN URL back in seconds. No html2pdf, no browser print dialogs.",
  },
  {
    q: "What happens if Claude is down?",
    a: "Every agent has a graceful fallback. Vision missing? Writer proceeds without it. Copy fails? A hand-tuned default ships. Zillow misses? Manual entry always works. The studio never blocks you.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Cancellations are handled inside the Stripe customer portal. Your account drops to Free at the end of the current billing period. Portfolios you've already generated stay accessible forever.",
  },
  {
    q: "Where is my data stored?",
    a: "Postgres on Supabase (US East), images on Cloudinary, auth on Clerk. Public share links use unguessable CUIDs. We never expose API keys to the browser, and we never sell data.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="border-t border-white/[0.06] py-28">
      <div className="mx-auto max-w-3xl px-6">
        <div className="mb-14">
          <p className="label-mono mb-3">FAQ</p>
          <h2 className="text-4xl font-medium tracking-tight text-neutral-50 md:text-5xl">
            Questions, answered.
          </h2>
        </div>
        <div className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
          {faqs.map((f) => (
            <details
              key={f.q}
              className="group cursor-pointer py-5 [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex items-center justify-between gap-4">
                <span className="text-[15px] font-medium text-neutral-100">{f.q}</span>
                <span className="font-mono text-base text-neutral-500 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-neutral-400">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
