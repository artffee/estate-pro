"use client";

import { useState } from "react";
import { Loader2, ArrowUpRight } from "lucide-react";
import type { PlanId } from "@/lib/types";

const upgradeable: { id: Exclude<PlanId, "FREE">; price: number; blurb: string }[] = [
  { id: "STARTER", price: 29, blurb: "10 portfolios, real PDF export." },
  { id: "PRO", price: 79, blurb: "Unlimited, vision AI, social export, Zillow." },
  { id: "AGENCY", price: 199, blurb: "10 team seats and shared brand presets." },
];

export function UpgradePanel({ currentPlan }: { currentPlan: PlanId }) {
  const [busy, setBusy] = useState<string | null>(null);

  async function checkout(planId: string) {
    setBusy(planId);
    try {
      const res = await fetch("/api/stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: planId.toLowerCase() }),
      });
      const json = await res.json();
      if (!res.ok || !json.url) throw new Error(json.error ?? "Checkout failed");
      window.location.href = json.url;
    } catch (e) {
      alert(e instanceof Error ? e.message : "Checkout failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="surface p-6">
      <p className="label-mono mb-3">Billing</p>
      <p className="mb-4 text-sm text-cream-200/80">
        You're on <span className="text-gold-300">{currentPlan}</span>. Upgrade in one click; cancel
        anytime from the Stripe portal.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {upgradeable.map((p) => {
          const isCurrent = p.id === currentPlan;
          return (
            <div key={p.id} className="rounded-lg border border-gold-400/15 bg-ink-900/40 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-400/80">{p.id}</p>
              <p className="mt-1 font-serif text-2xl text-cream-50">${p.price}<span className="text-sm text-cream-300/60">/mo</span></p>
              <p className="mt-1 text-xs text-cream-300/70">{p.blurb}</p>
              <button
                onClick={() => checkout(p.id)}
                disabled={isCurrent || busy === p.id}
                className="btn-gold mt-4 w-full justify-center !py-2 !text-xs disabled:cursor-not-allowed"
              >
                {busy === p.id ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : isCurrent ? (
                  "Current plan"
                ) : (
                  <>Upgrade <ArrowUpRight size={12} /></>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
