import { NextRequest, NextResponse } from "next/server";
import Parser from "rss-parser";
import { dailyBriefing, summarizeArticle } from "@/lib/claude";

export const runtime = "nodejs";

const FEEDS = [
  { url: "https://www.housingwire.com/feed/", source: "HousingWire", category: "Market" },
  { url: "https://www.inman.com/feed/", source: "Inman", category: "Market" },
  { url: "https://www.redfin.com/blog/feed/", source: "Redfin", category: "Market" },
  { url: "https://www.nar.realtor/newsroom/rss", source: "NAR", category: "Rates" },
  { url: "https://www.propertytechnologynews.com/feed", source: "PropTech Insider", category: "PropTech" },
  { url: "https://feeds.marketwatch.com/marketwatch/realestate/", source: "MarketWatch", category: "Economy" },
];

interface Article {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  category: string;
  description: string;
}

async function fetchAll(): Promise<Article[]> {
  const parser = new Parser({ timeout: 8000 });
  const results = await Promise.allSettled(
    FEEDS.map(async (f) => {
      const feed = await parser.parseURL(f.url);
      return (feed.items ?? []).slice(0, 8).map<Article>((it) => ({
        title: (it.title ?? "").trim(),
        link: it.link ?? "",
        pubDate: it.isoDate ?? it.pubDate ?? new Date().toISOString(),
        source: f.source,
        category: f.category,
        description: ((it.contentSnippet ?? it.summary ?? "") as string).slice(0, 320).trim(),
      }));
    }),
  );

  const all = results
    .filter((r): r is PromiseFulfilledResult<Article[]> => r.status === "fulfilled")
    .flatMap((r) => r.value);

  // dedupe by lowercased title prefix
  const seen = new Set<string>();
  const deduped = all.filter((a) => {
    const k = a.title.toLowerCase().slice(0, 40);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  return deduped.sort((a, b) => +new Date(b.pubDate) - +new Date(a.pubDate)).slice(0, 60);
}

export async function GET(req: NextRequest) {
  const wantBriefing = req.nextUrl.searchParams.get("briefing");

  try {
    const articles = await fetchAll();
    const out: Record<string, unknown> = {
      articles,
      total: articles.length,
      updatedAt: new Date().toISOString(),
    };
    if (wantBriefing) {
      const titles = articles.slice(0, 12).map((a) => a.title);
      out.briefing = await dailyBriefing(titles);
    }
    return NextResponse.json(out);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "News failed", articles: [] },
      { status: 200 },
    );
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.title) return NextResponse.json({ error: "title required" }, { status: 400 });
  const summary = await summarizeArticle(body.title, body.desc ?? "");
  return NextResponse.json({ summary });
}
