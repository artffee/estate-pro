import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Cta() {
  return (
    <section className="border-t border-white/[0.06] py-32">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <h2 className="text-4xl font-medium tracking-tightest text-neutral-50 md:text-6xl">
          Your next listing deserves a finished portfolio.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-neutral-400">
          Three full portfolios per month, every output format, no card required. You can be
          sending a branded PDF in less than ten minutes.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link href="/sign-up" className="btn-gold">
            Get started <ArrowRight size={15} />
          </Link>
          <Link href="#pricing" className="btn-ghost">
            See pricing
          </Link>
        </div>
      </div>
    </section>
  );
}
