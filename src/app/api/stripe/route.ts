import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { requireUser } from "@/lib/plan-guard";
import { STRIPE_PRICE_IDS, type PlanId } from "@/lib/types";
import { prisma } from "@/lib/prisma";
import { appUrl } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;
  const { user } = guard;

  const body = await req.json().catch(() => null);
  const planKey = String(body?.planId ?? "").toUpperCase() as PlanId;
  if (planKey === "FREE" || !["STARTER", "PRO", "AGENCY"].includes(planKey)) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  const priceId = STRIPE_PRICE_IDS[planKey as Exclude<PlanId, "FREE">];
  if (!priceId) {
    return NextResponse.json(
      { error: `Stripe price for ${planKey} is not configured.` },
      { status: 500 },
    );
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { email: true, stripeCustomerId: true },
  });

  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    customer: dbUser?.stripeCustomerId ?? undefined,
    customer_email: dbUser?.stripeCustomerId ? undefined : dbUser?.email,
    success_url: appUrl("/dashboard?upgraded=1"),
    cancel_url: appUrl("/dashboard/settings?canceled=1"),
    allow_promotion_codes: true,
    client_reference_id: user.id,
    subscription_data: {
      metadata: { userId: user.id, plan: planKey },
    },
    metadata: { userId: user.id, plan: planKey },
  });

  return NextResponse.json({ url: session.url });
}
