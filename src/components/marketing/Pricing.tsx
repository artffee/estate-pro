import Link from "next/link";
import { Check } from "lucide-react";

interface Plan {
  id: "FREE" | "STARTER" | "PRO" | "AGENCY";
  name: string;
  price: number;
  blurb: string;
  features: string[];
  recommended?: boolean;
}

const plans: Plan[] = [
  {
    id: "FREE",
    name: "Free",
    price: 0,
    blurb: "Try the studio. No card required.",
    features: [
      "3 portfolios per month",
      "2 output formats",
      "3 templates",
      "Email delivery, QR, history",
      "Live news hub",
    ],
  },
  {
    id: "STARTER",
    name: "Starter",
    price: 29,
    blurb: "For agents shipping a couple of listings a week.",
    features: [
      "10 portfolios per month",
      "Real PDF export",
      "6 templates",
      "Everything in Free",
    ],
  },
  {
    id: "PRO",
    name: "Pro",
    price: 79,
    recommended: true,
    blurb: "The default. Vision, Zillow, social, unlimited.",
    features: [
      "Unlimited portfolios",
      "Vision AI on every photo",
      "Zillow address lookup",
      "Social export — 7 formats",
      "15+ templates, 4 modes",
    ],
  },
  {
    id: "AGENCY",
    name: "Agency",
    price: 199,
    blurb: "For brokerages with a team.",
    features: [
      "10 team seats",
      "Shared brand presets",
      "Aggregate analytics",
      "Priority email support",
      "Everything in Pro",
    ],
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="border-t border-white/[0.06] py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-16 max-w-2xl">
          <p className="label-mono mb-3">Pricing</p>
          <h2 className="text-4xl font-medium tracking-tight text-neutral-50 md:text-5xl">
            Pricing that stays out of the way.
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-neutral-400">
            One Pro subscription pays for itself the first time you don't have to hire a
            copywriter. Cancel anytime from the Stripe portal.
          </p>
        </div>

        <div className="grid gap-px overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.06] md:grid-cols-2 lg:grid-cols-4">
          {plans.map((p) => (
            <div
              key={p.id}
              className="relative flex flex-col bg-ink-900 p-7"
            >
              {p.recommended && (
                <span className="absolute right-5 top-5 font-mono text-[10px] uppercase tracking-[0.16em] text-emerald-400">
                  Recommended
                </span>
              )}

              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                {p.id}
              </p>
              <h3 className="mt-1 text-xl font-medium text-neutral-50">{p.name}</h3>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-4xl font-medium tracking-tight text-neutral-50">
                  ${p.price}
                </span>
                <span className="text-sm text-neutral-500">/mo</span>
              </div>
              <p className="mt-2 min-h-[3rem] text-[13px] leading-relaxed text-neutral-400">
                {p.blurb}
              </p>

              <Link
                href={p.id === "FREE" ? "/sign-up" : `/sign-up?plan=${p.id.toLowerCase()}`}
                className={
                  p.recommended
                    ? "btn-gold mt-6 justify-center"
                    : "btn-ghost mt-6 justify-center"
                }
              >
                {p.id === "FREE" ? "Start free" : "Choose plan"}
              </Link>

              <ul className="mt-7 space-y-3 border-t border-white/[0.06] pt-6">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[13px] text-neutral-300">
                    <Check size={13} className="mt-0.5 shrink-0 text-neutral-500" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-10 text-center text-xs text-neutral-500">
          All plans include unlimited portfolio history, secure share pages, and SOC-2-grade infra
          (Vercel · Supabase · Clerk · Stripe).
        </p>
      </div>
    </section>
  );
}
