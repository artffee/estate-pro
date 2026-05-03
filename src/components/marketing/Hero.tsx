import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2400&q=80";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-6 pt-24 pb-12 md:pt-32">
        {/* Eyebrow */}
        <p className="mb-8 inline-flex items-center gap-2 text-[12px] text-neutral-500">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Built with Claude · 6-agent AI pipeline
        </p>

        {/* Headline */}
        <h1 className="max-w-4xl text-[44px] font-medium leading-[1.05] tracking-tightest text-neutral-50 md:text-[68px]">
          The fastest way to take a listing from photos to a finished portfolio.
        </h1>

        <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-neutral-400">
          Estate Pro is the AI studio for US real estate agents. Upload photos, point at an
          address, and ship a magazine-grade portfolio — digital, PDF, email, social — in under a
          minute.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link href="/sign-up" className="btn-gold">
            Get started <ArrowRight size={15} />
          </Link>
          <Link href="#showcase" className="btn-ghost">
            See examples
          </Link>
        </div>

        <p className="mt-5 text-[13px] text-neutral-500">
          Free forever for 3 portfolios a month. No credit card.
        </p>
      </div>

      {/* Product preview window */}
      <div className="mx-auto max-w-6xl px-6 pb-20">
        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-ink-800 shadow-2xl">
          {/* macOS-like chrome */}
          <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-4 py-2.5">
            <div className="h-2.5 w-2.5 rounded-full bg-white/10" />
            <div className="h-2.5 w-2.5 rounded-full bg-white/10" />
            <div className="h-2.5 w-2.5 rounded-full bg-white/10" />
            <div className="ml-3 flex h-5 items-center rounded-md bg-white/[0.04] px-2 font-mono text-[10px] text-neutral-500">
              estate.pro/dashboard
            </div>
          </div>

          <div className="grid md:grid-cols-12">
            {/* Photo side */}
            <div className="relative aspect-[4/3] md:col-span-7 md:aspect-auto md:min-h-[520px]">
              <Image
                src={HERO_IMAGE}
                alt="Modern luxury home interior"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 60vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/60 via-ink-900/0 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/70">
                    24 Coastal Bluff Road · Carmel, CA
                  </p>
                  <p className="mt-1 font-serif text-2xl text-white">
                    A house that breathes slowly.
                  </p>
                </div>
                <span className="chip">Editorial</span>
              </div>
            </div>

            {/* Output side */}
            <div className="border-t border-white/[0.06] md:col-span-5 md:border-l md:border-t-0">
              <div className="space-y-6 p-6 md:p-8">
                <div>
                  <p className="label-mono mb-2">Vision · 4 photos</p>
                  <ul className="space-y-1.5 text-sm text-neutral-300">
                    {[
                      "Mid-century coastal architecture",
                      "Bleached oak flooring",
                      "Ocean-facing primary suite",
                      "Restored stone fireplace",
                    ].map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <span className="mt-1.5 inline-block h-1 w-1 rounded-full bg-neutral-500" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-white/[0.06] pt-6">
                  <p className="label-mono mb-2">Copy</p>
                  <p className="text-[13px] leading-relaxed text-neutral-300">
                    Cliff-edge cypress, oak floors warmed by afternoon light, a kitchen that opens
                    like a second living room. Quiet, considered, west-coast.
                  </p>
                </div>

                <div className="border-t border-white/[0.06] pt-6">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="label-mono">Asking</p>
                      <p className="mt-0.5 text-2xl font-medium tabular-nums text-neutral-100">
                        $4,250,000
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="label-mono">Generated</p>
                      <p className="mt-0.5 text-2xl font-medium tabular-nums text-neutral-100">
                        47<span className="text-base text-neutral-500">s</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
