"use client";

import { useState } from "react";
import { Download, Mail, Share2, Loader2, Sparkles, ExternalLink } from "lucide-react";
import type { CopyOutput } from "@/lib/types";

interface Props {
  form: {
    address: string;
    price: string;
    beds: string;
    baths: string;
    sqft: string;
    yearBuilt: string;
    agentName: string;
    agency: string;
    contact: string;
    color: string;
  };
  copy: CopyOutput | null;
  shareToken: string | null;
  portfolioId: string | null;
  imageDataUrls: string[];
  generating: boolean;
}

export function PortfolioPreview({
  form,
  copy,
  shareToken,
  portfolioId,
  imageDataUrls,
  generating,
}: Props) {
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailTo, setEmailTo] = useState("");
  const [sending, setSending] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const accent = form.color || "#c49a3c";
  const hero = imageDataUrls[0];
  const headline = copy?.headline ?? form.address ?? "Untitled portfolio";

  const shareUrl =
    shareToken && typeof window !== "undefined"
      ? `${window.location.origin}/listing/${shareToken}`
      : null;

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }

  async function copyShare() {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    flash("Share link copied");
  }

  async function downloadPdf() {
    if (!portfolioId || !copy) return;
    setDownloading(true);
    try {
      const html = renderPortfolioHtml({ form, copy, hero, accent, imageDataUrls });
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          portfolioId,
          htmlContent: html,
          filename: `estate-pro-${portfolioId}`,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "PDF failed");
      window.open(json.url, "_blank");
    } catch (e) {
      flash(e instanceof Error ? e.message : "PDF failed");
    } finally {
      setDownloading(false);
    }
  }

  async function sendEmail() {
    if (!emailTo || !portfolioId || !shareToken) return;
    setSending(true);
    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: emailTo,
          subject: `${form.address} — your private listing`,
          portfolioId,
          shareToken,
          agentName: form.agentName,
          agency: form.agency,
          contact: form.contact,
          propertyAddress: form.address,
          propertyPrice: form.price,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Email failed");
      flash("Email sent");
      setEmailOpen(false);
      setEmailTo("");
    } catch (e) {
      flash(e instanceof Error ? e.message : "Email failed");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="surface relative overflow-hidden">
      {toast && (
        <div className="absolute right-3 top-3 z-10 rounded-md border border-gold-400/30 bg-ink-900/90 px-3 py-1.5 text-xs text-gold-200">
          {toast}
        </div>
      )}

      <div
        className="relative aspect-[4/5] overflow-hidden"
        style={{
          background: hero
            ? "transparent"
            : `linear-gradient(135deg, #1c1916 0%, #26221d 60%, ${accent}30 100%)`,
        }}
      >
        {hero ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={hero} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-cream-300/40">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em]">
              upload a photo to see preview
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/40 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-6">
          <p
            className="font-mono text-[10px] uppercase tracking-[0.22em]"
            style={{ color: accent }}
          >
            {form.address || "Address pending"}
          </p>
          <h2 className="mt-2 font-serif text-3xl leading-tight text-cream-50">
            {generating ? <Skel /> : headline}
          </h2>
          {(form.price || copy?.subheadline) && (
            <p className="mt-2 text-sm text-cream-200/85">
              {copy?.subheadline ?? (form.price ? `Offered at ${form.price}` : "")}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-4 p-6">
        {generating && !copy && (
          <div className="flex items-center gap-2 text-sm text-gold-300">
            <Loader2 size={14} className="animate-spin" />
            Director · Analyst · Vision · Writer · Designer · Publisher…
          </div>
        )}

        {copy?.pull_quote && (
          <blockquote
            className="border-l-2 pl-4 font-serif text-base italic text-cream-100/90"
            style={{ borderColor: accent }}
          >
            “{copy.pull_quote}”
          </blockquote>
        )}

        {copy?.description && (
          <p className="text-sm leading-relaxed text-cream-200/85">{copy.description}</p>
        )}

        {copy?.features && copy.features.length > 0 && (
          <ul className="grid grid-cols-2 gap-1.5 text-xs text-cream-200/85">
            {copy.features.slice(0, 6).map((f, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="mt-1 inline-block h-1 w-1 rounded-full" style={{ background: accent }} />
                {f}
              </li>
            ))}
          </ul>
        )}

        {copy && (
          <div className="flex flex-wrap gap-2 border-t border-gold-400/10 pt-4">
            <button onClick={copyShare} className="btn-ghost !py-2 !text-xs" disabled={!shareUrl}>
              <Share2 size={12} /> Share link
            </button>
            <button
              onClick={downloadPdf}
              className="btn-ghost !py-2 !text-xs"
              disabled={!portfolioId || downloading}
            >
              {downloading ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />}
              PDF
            </button>
            <button
              onClick={() => setEmailOpen((v) => !v)}
              className="btn-ghost !py-2 !text-xs"
              disabled={!shareToken}
            >
              <Mail size={12} /> Email
            </button>
            {shareUrl && (
              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost !py-2 !text-xs"
              >
                <ExternalLink size={12} /> Open
              </a>
            )}
          </div>
        )}

        {emailOpen && (
          <div className="rounded-md border border-gold-400/20 bg-ink-900/50 p-3">
            <p className="label-mono mb-2">Send to client</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="client@example.com"
                value={emailTo}
                onChange={(e) => setEmailTo(e.target.value)}
                className="input"
              />
              <button onClick={sendEmail} disabled={sending} className="btn-gold !py-2 !text-xs">
                {sending ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                Send
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Skel() {
  return (
    <div className="space-y-2">
      <div className="h-6 w-3/4 animate-pulse rounded bg-cream-300/15" />
      <div className="h-6 w-1/2 animate-pulse rounded bg-cream-300/10" />
    </div>
  );
}

export function renderPortfolioHtml({
  form,
  copy,
  hero,
  accent,
  imageDataUrls,
}: {
  form: Props["form"];
  copy: CopyOutput;
  hero?: string;
  accent: string;
  imageDataUrls: string[];
}): string {
  const heroSrc = hero || imageDataUrls[0] || "";
  const grid = imageDataUrls.slice(1, 7);
  return `<!doctype html><html><head><meta charset="utf-8"/><title>${escape(
    copy.headline,
  )}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:Georgia,serif;color:#141210;background:#fbf9f4;line-height:1.5}
  .page{padding:48px;page-break-after:always}
  .label{font:10px/1 ui-monospace,Menlo,monospace;letter-spacing:.22em;text-transform:uppercase;color:${accent}}
  h1{font-size:54px;line-height:1.05;margin:14px 0 8px;color:#141210}
  h2{font-size:32px;margin:24px 0 10px}
  .price{font-size:28px;color:${accent};font-weight:700}
  .meta{font:11px/1.6 ui-monospace,Menlo,monospace;letter-spacing:.16em;text-transform:uppercase;color:#5a4517}
  .quote{font-style:italic;font-size:22px;line-height:1.4;color:#141210;border-left:3px solid ${accent};padding-left:18px;margin:30px 0}
  .desc{font-size:14px;color:#1c1916;max-width:62ch;margin:18px 0}
  .grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:24px}
  .grid img{width:100%;height:200px;object-fit:cover;border-radius:4px}
  .feats{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px;font-size:13px;margin-top:18px}
  .feats li{list-style:none;padding-left:14px;position:relative}
  .feats li:before{content:"";width:4px;height:4px;background:${accent};border-radius:50%;position:absolute;left:0;top:9px}
  .hero{width:100%;height:520px;object-fit:cover;border-radius:4px;margin-top:18px}
  .agent{margin-top:48px;padding-top:24px;border-top:1px solid #e8dfcb;font-size:13px;color:#5a4517}
  .pre-tag{color:${accent};font:10px/1 ui-monospace,Menlo,monospace;letter-spacing:.22em;text-transform:uppercase}
</style></head>
<body>
<section class="page">
  <p class="label">Estate Pro · Portfolio</p>
  <h1>${escape(copy.headline)}</h1>
  <p class="meta">${escape(form.address)}${form.price ? ` · ${escape(form.price)}` : ""}</p>
  ${heroSrc ? `<img class="hero" src="${heroSrc}" alt=""/>` : ""}
  <p class="quote">“${escape(copy.pull_quote)}”</p>
  <p class="desc">${escape(copy.description)}</p>
  <ul class="feats">${copy.features.map((f) => `<li>${escape(f)}</li>`).join("")}</ul>
</section>
${grid.length ? `<section class="page">
  <p class="label">Gallery</p>
  <h2>Inside the residence</h2>
  <div class="grid">${grid.map((g) => `<img src="${g}" alt=""/>`).join("")}</div>
  <div class="agent">
    ${escape(form.agentName || "")} ${form.agency ? "· " + escape(form.agency) : ""}<br/>
    ${escape(form.contact || "")}
  </div>
</section>` : ""}
</body></html>`;
}

function escape(s: string) {
  return (s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
