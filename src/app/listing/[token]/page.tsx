import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { CopyOutput } from "@/lib/types";
import { QrCode, ArrowRight } from "lucide-react";
import { appUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface Props {
  params: { token: string };
}

export async function generateMetadata({ params }: Props) {
  const p = await prisma.portfolio.findUnique({
    where: { shareToken: params.token },
    select: { title: true, address: true },
  });
  if (!p) return { title: "Not found" };
  return {
    title: `${p.title} — Estate Pro`,
    description: p.address,
  };
}

export default async function ListingPage({ params }: Props) {
  const portfolio = await prisma.portfolio.findUnique({
    where: { shareToken: params.token },
  });
  if (!portfolio) return notFound();

  // Fire-and-forget view count increment
  prisma.portfolio
    .update({ where: { id: portfolio.id }, data: { viewCount: { increment: 1 } } })
    .catch(() => {});

  const copy: CopyOutput | null = portfolio.copyData ? JSON.parse(portfolio.copyData) : null;
  const images: string[] = portfolio.imageUrls ? JSON.parse(portfolio.imageUrls) : [];
  const hero = images[0];
  const grid = images.slice(1, 7);

  return (
    <main className="min-h-screen bg-cream-50 text-ink-900">
      <header className="border-b border-ink-900/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-ink-900 font-serif text-lg text-gold-300">
              E
            </div>
            <p className="font-serif text-base text-ink-900">Estate Pro</p>
          </Link>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-500">
            Private listing · {portfolio.viewCount} views
          </p>
        </div>
      </header>

      <section className="relative">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-ink-700 md:aspect-[21/9]">
          {hero ? (
            <Image src={hero} alt="" fill className="object-cover" priority />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-ink-700 to-ink-900 text-cream-300/40">
              <p className="font-mono text-xs uppercase tracking-widest">no hero photo</p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/20 to-transparent" />
        </div>

        <div className="mx-auto -mt-32 max-w-4xl px-6">
          <div className="rounded-xl bg-cream-50 p-8 shadow-2xl md:p-12">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-500">
              {portfolio.address}
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-tight text-ink-900 md:text-6xl">
              {copy?.headline ?? portfolio.title}
            </h1>
            {(copy?.subheadline || portfolio.price) && (
              <p className="mt-4 max-w-2xl text-lg text-ink-700">
                {copy?.subheadline ?? `Offered at ${portfolio.price}`}
              </p>
            )}
            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-ink-900/10 pt-6 text-sm md:grid-cols-4">
              {portfolio.beds && <Stat l="Bedrooms" v={portfolio.beds} />}
              {portfolio.baths && <Stat l="Bathrooms" v={portfolio.baths} />}
              {portfolio.sqft && <Stat l="Sqft" v={portfolio.sqft} />}
              {portfolio.yearBuilt && <Stat l="Built" v={portfolio.yearBuilt} />}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-3xl px-6">
        {copy?.pull_quote && (
          <blockquote className="border-l-2 border-gold-400 pl-6 font-serif text-2xl italic leading-relaxed text-ink-800 md:text-3xl">
            “{copy.pull_quote}”
          </blockquote>
        )}
        {copy?.description && (
          <p className="mt-10 whitespace-pre-line text-base leading-relaxed text-ink-700">
            {copy.description}
          </p>
        )}
        {copy?.features && copy.features.length > 0 && (
          <div className="mt-12">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-500">
              Highlights
            </p>
            <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {copy.features.map((f, i) => (
                <li key={i} className="flex items-start gap-3 border-t border-ink-900/10 pt-3">
                  <span className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-gold-500" />
                  <span className="text-ink-700">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {grid.length > 0 && (
        <section className="mx-auto mt-20 max-w-6xl px-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-500">
            Inside the residence
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3">
            {grid.map((src, i) => (
              <div
                key={i}
                className="relative aspect-[4/3] overflow-hidden rounded-lg bg-cream-200"
              >
                <Image src={src} alt="" fill className="object-cover" />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto my-24 max-w-3xl px-6 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-500">
          Open house ready
        </p>
        <h2 className="mt-3 font-serif text-3xl text-ink-900 md:text-4xl">
          Scan to share, or visit again later.
        </h2>
        <div className="mt-8 inline-flex flex-col items-center rounded-2xl border border-ink-900/10 bg-white p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={appUrl(`/api/qr/${portfolio.shareToken}`)}
            alt="QR code"
            className="h-44 w-44"
          />
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-700">
            estate.studio/listing/{portfolio.shareToken.slice(0, 8)}…
          </p>
        </div>
      </section>

      <footer className="border-t border-ink-900/10 bg-ink-900 py-10 text-cream-100">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 md:flex-row">
          <p className="font-serif">{copy?.tagline ?? "Presented by Estate Pro"}</p>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-gold-300">
            Built with Estate Pro <ArrowRight size={14} />
          </Link>
        </div>
      </footer>
    </main>
  );
}

function Stat({ l, v }: { l: string; v: string }) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold-500">{l}</p>
      <p className="mt-1 font-serif text-2xl text-ink-900">{v}</p>
    </div>
  );
}
