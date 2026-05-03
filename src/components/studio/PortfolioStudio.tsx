"use client";

import { useState } from "react";
import { Sparkles, Search, Loader2, Image as ImageIcon, X, Wand2 } from "lucide-react";
import type { CopyOutput, GenerationMode, GenerationTone } from "@/lib/types";
import { PortfolioPreview } from "./PortfolioPreview";

interface FormState {
  address: string;
  price: string;
  beds: string;
  baths: string;
  sqft: string;
  yearBuilt: string;
  type: string;
  features: string;
  agentName: string;
  agency: string;
  contact: string;
  color: string;
}

const MODES: { id: GenerationMode; label: string; desc: string }[] = [
  { id: "professional", label: "Professional", desc: "Clean editorial layout" },
  { id: "magazine", label: "Magazine", desc: "Hero spreads, pull quotes" },
  { id: "multimedia", label: "Multimedia", desc: "Video-ready, motion-friendly" },
  { id: "slideshow", label: "Slideshow", desc: "Open-house presentation" },
];

const TONES: { id: GenerationTone; label: string }[] = [
  { id: "luxury", label: "Luxury" },
  { id: "professional", label: "Professional" },
  { id: "bold", label: "Bold" },
  { id: "poetic", label: "Poetic" },
  { id: "concise", label: "Concise" },
];

export function PortfolioStudio() {
  const [form, setForm] = useState<FormState>({
    address: "",
    price: "",
    beds: "",
    baths: "",
    sqft: "",
    yearBuilt: "",
    type: "Single Family Home",
    features: "",
    agentName: "",
    agency: "",
    contact: "",
    color: "#c49a3c",
  });

  const [images, setImages] = useState<{ data: string; name: string }[]>([]);
  const [mode, setMode] = useState<GenerationMode>("professional");
  const [tone, setTone] = useState<GenerationTone>("luxury");

  const [lookingUp, setLookingUp] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copy, setCopy] = useState<CopyOutput | null>(null);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [portfolioId, setPortfolioId] = useState<string | null>(null);

  function set<K extends keyof FormState>(k: K, v: FormState[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    const next: { data: string; name: string }[] = [];
    for (const f of Array.from(files).slice(0, 20 - images.length)) {
      const reader = new FileReader();
      const data: string = await new Promise((res, rej) => {
        reader.onload = () => res(reader.result as string);
        reader.onerror = rej;
        reader.readAsDataURL(f);
      });
      next.push({ data, name: f.name });
    }
    setImages((cur) => [...cur, ...next]);
  }

  async function lookup() {
    if (!form.address.trim()) {
      setError("Enter an address or Zillow URL first.");
      return;
    }
    setError(null);
    setLookingUp(true);
    try {
      const isUrl = /^https?:\/\//i.test(form.address);
      const res = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isUrl ? { url: form.address } : { address: form.address }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Lookup failed");
      setForm((f) => ({
        ...f,
        address: json.address ?? f.address,
        price: json.price ?? f.price,
        beds: json.beds ?? f.beds,
        baths: json.baths ?? f.baths,
        sqft: json.sqft ?? f.sqft,
        yearBuilt: json.year ?? f.yearBuilt,
        type: json.type ?? f.type,
        features: json.features ?? f.features,
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lookup failed");
    } finally {
      setLookingUp(false);
    }
  }

  async function generate() {
    if (!form.address.trim()) {
      setError("Address is required.");
      return;
    }
    setError(null);
    setGenerating(true);
    setCopy(null);
    setShareToken(null);

    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property: {
            address: form.address,
            price: form.price,
            beds: form.beds,
            baths: form.baths,
            sqft: form.sqft,
            yearBuilt: form.yearBuilt,
            type: form.type,
            features: form.features,
          },
          brand: {
            name: form.agentName,
            agency: form.agency,
            contact: form.contact,
            color: form.color,
          },
          images: images.map((i) => i.data),
          mode,
          tone,
          style: "luxury",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.upgrade) {
          setError(json.error || "Upgrade required for this feature.");
        } else {
          setError(json.error || "Generation failed");
        }
        return;
      }
      setCopy(json.copy);
      setShareToken(json.shareToken);
      setPortfolioId(json.portfolioId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="label-mono mb-2">01 / Studio</p>
          <h1 className="font-serif text-4xl text-cream-50">New portfolio</h1>
          <p className="mt-1 text-sm text-cream-300/70">
            Address + photos → editorial portfolio. Lookup is on Pro; everything else is on Free.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={generate}
            disabled={generating}
            className="btn-gold disabled:opacity-60"
          >
            {generating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {generating ? "Generating…" : "Generate portfolio"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-md border border-rose-400/30 bg-rose-400/5 p-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT — form */}
        <div className="space-y-6 lg:col-span-7">
          <div className="surface p-6">
            <p className="label-mono mb-4">Property</p>
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  className="input"
                  placeholder="Address or paste Zillow / Redfin URL"
                  value={form.address}
                  onChange={(e) => set("address", e.target.value)}
                />
                <button
                  type="button"
                  onClick={lookup}
                  disabled={lookingUp}
                  className="btn-ghost shrink-0"
                  title="Pro plan: auto-fills from Zillow"
                >
                  {lookingUp ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                  Lookup
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                <input
                  className="input"
                  placeholder="Price ($)"
                  value={form.price}
                  onChange={(e) => set("price", e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Beds"
                  value={form.beds}
                  onChange={(e) => set("beds", e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Baths"
                  value={form.baths}
                  onChange={(e) => set("baths", e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Sqft"
                  value={form.sqft}
                  onChange={(e) => set("sqft", e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Year built"
                  value={form.yearBuilt}
                  onChange={(e) => set("yearBuilt", e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Type"
                  value={form.type}
                  onChange={(e) => set("type", e.target.value)}
                />
              </div>
              <textarea
                className="input min-h-[80px]"
                placeholder="Notes for the AI — finishes, history, anything you want highlighted."
                value={form.features}
                onChange={(e) => set("features", e.target.value)}
              />
            </div>
          </div>

          <div className="surface p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="label-mono">Photos</p>
              <p className="text-xs text-cream-300/60">{images.length}/20</p>
            </div>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-gold-400/25 bg-ink-900/40 p-8 transition-colors hover:border-gold-400/50 hover:bg-ink-900/60">
              <ImageIcon size={20} className="text-gold-300" />
              <span className="text-sm text-cream-200">Click or drag to upload listing photos</span>
              <span className="text-xs text-cream-300/60">JPG, PNG · up to 20 · base64 in-memory</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </label>
            {images.length > 0 && (
              <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-6">
                {images.map((img, i) => (
                  <div key={i} className="group relative aspect-square overflow-hidden rounded-md border border-gold-400/15">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.data} alt={img.name} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages((cur) => cur.filter((_, x) => x !== i))}
                      className="absolute right-1 top-1 rounded-full bg-ink-900/80 p-1 text-cream-100 opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="surface p-6">
            <p className="label-mono mb-4">Voice</p>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="mb-2 text-xs text-cream-300/70">Mode</p>
                <div className="grid grid-cols-2 gap-2">
                  {MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      className={`rounded-md border px-3 py-2 text-left text-sm transition-colors ${
                        mode === m.id
                          ? "border-gold-400/60 bg-gold-400/10 text-cream-50"
                          : "border-gold-400/15 bg-ink-900/40 text-cream-200 hover:border-gold-400/30"
                      }`}
                    >
                      <div className="font-medium">{m.label}</div>
                      <div className="text-[11px] text-cream-300/60">{m.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs text-cream-300/70">Tone</p>
                <div className="flex flex-wrap gap-2">
                  {TONES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTone(t.id)}
                      className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                        tone === t.id
                          ? "border-gold-400/60 bg-gold-400/10 text-cream-50"
                          : "border-gold-400/15 text-cream-200 hover:border-gold-400/30"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="surface p-6">
            <p className="label-mono mb-4">Brand</p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <input
                className="input"
                placeholder="Your name"
                value={form.agentName}
                onChange={(e) => set("agentName", e.target.value)}
              />
              <input
                className="input"
                placeholder="Agency"
                value={form.agency}
                onChange={(e) => set("agency", e.target.value)}
              />
              <input
                className="input md:col-span-2"
                placeholder="Contact (phone or email shown on the share page)"
                value={form.contact}
                onChange={(e) => set("contact", e.target.value)}
              />
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs text-cream-300/70">Accent color</label>
                <input
                  type="color"
                  className="h-10 w-20 rounded-md border border-gold-400/15 bg-ink-900 p-1"
                  value={form.color}
                  onChange={(e) => set("color", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT — preview */}
        <div className="lg:col-span-5">
          <div className="sticky top-24">
            <PortfolioPreview
              form={form}
              copy={copy}
              shareToken={shareToken}
              portfolioId={portfolioId}
              imageDataUrls={images.map((i) => i.data)}
              generating={generating}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
