"use client";

import { useEffect, useState } from "react";
import { Loader2, Sparkles, ExternalLink, RefreshCw } from "lucide-react";

interface Article {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  category: string;
  description: string;
}

const CATEGORIES = ["All", "Market", "Rates", "PropTech", "Economy"] as const;

export function NewsHub() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [briefing, setBriefing] = useState<string[]>([]);
  const [briefingLoading, setBriefingLoading] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");
  const [error, setError] = useState<string | null>(null);

  async function load(withBriefing = false) {
    setLoading(true);
    setError(null);
    try {
      if (withBriefing) setBriefingLoading(true);
      const res = await fetch(`/api/news${withBriefing ? "?briefing=1" : ""}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "News failed");
      setArticles(json.articles ?? []);
      if (json.briefing) setBriefing(json.briefing);
      setUpdatedAt(json.updatedAt ?? new Date().toISOString());
    } catch (e) {
      setError(e instanceof Error ? e.message : "News failed");
    } finally {
      setLoading(false);
      setBriefingLoading(false);
    }
  }

  useEffect(() => {
    load(false);
  }, []);

  const visible = filter === "All" ? articles : articles.filter((a) => a.category === filter);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="label-mono mb-2">03 / Market intel</p>
          <h1 className="font-serif text-4xl text-cream-50">News hub</h1>
          <p className="mt-1 text-sm text-cream-300/70">
            6 sources, parallel fetch, deduped. {updatedAt ? `Updated ${new Date(updatedAt).toLocaleTimeString()}` : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => load(true)}
            disabled={briefingLoading}
            className="btn-gold !py-2 !text-xs"
          >
            {briefingLoading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
            AI daily briefing
          </button>
          <button onClick={() => load(false)} disabled={loading} className="btn-ghost !py-2 !text-xs">
            {loading ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-md border border-rose-400/30 bg-rose-400/5 p-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {briefing.length > 0 && (
        <div className="surface relative mb-8 overflow-hidden p-6">
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gold-400/10 blur-3xl" />
          <div className="relative">
            <p className="label-mono mb-3">AI briefing · {new Date().toLocaleDateString()}</p>
            <ul className="space-y-3">
              {briefing.map((b, i) => (
                <li key={i} className="flex gap-3 text-cream-100/90">
                  <span className="font-mono text-xs text-gold-300/70">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 text-sm leading-relaxed">{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              filter === c
                ? "border-gold-400/60 bg-gold-400/10 text-cream-50"
                : "border-gold-400/15 text-cream-200 hover:border-gold-400/30"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {visible.map((a, i) => (
          <a
            key={i}
            href={a.link}
            target="_blank"
            rel="noopener noreferrer"
            className="surface p-5 surface-hover"
          >
            <div className="flex items-center justify-between">
              <span className="chip">{a.category}</span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-cream-300/50">
                {a.source}
              </span>
            </div>
            <h3 className="mt-3 font-serif text-lg leading-snug text-cream-50">{a.title}</h3>
            <p className="mt-2 line-clamp-3 text-sm text-cream-200/75">{a.description}</p>
            <p className="mt-3 flex items-center gap-1 text-[11px] text-gold-300/80">
              Read at source <ExternalLink size={10} />
            </p>
          </a>
        ))}
        {visible.length === 0 && !loading && (
          <p className="col-span-full text-center text-sm text-cream-300/60">No articles in this filter.</p>
        )}
      </div>
    </div>
  );
}
