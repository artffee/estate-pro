import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import { PLAN_LIMITS, type PlanId } from "./types";
import { startOfMonth } from "./utils";

export interface GuardSuccess {
  ok: true;
  user: {
    id: string;
    clerkId: string;
    email: string;
    plan: PlanId;
  };
}

export type GuardResult = GuardSuccess | { ok: false; response: NextResponse };

export async function requireUser(): Promise<GuardResult> {
  const { userId: clerkId } = auth();
  if (!clerkId) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true, clerkId: true, email: true, plan: true },
  });
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "User record not found. Reload the dashboard." },
        { status: 404 },
      ),
    };
  }
  return { ok: true, user: { ...user, plan: user.plan as PlanId } };
}

export async function enforceFeature(
  user: { id: string; plan: PlanId },
  feature: keyof Omit<
    (typeof PLAN_LIMITS)["FREE"],
    "monthlyPortfolios" | "formats" | "templates" | "teamSeats" | "priceMonthly"
  >,
): Promise<NextResponse | null> {
  const limits = PLAN_LIMITS[user.plan];
  if (!limits[feature]) {
    return NextResponse.json(
      {
        error: `Your ${user.plan.toLowerCase()} plan does not include this feature.`,
        upgrade: true,
      },
      { status: 403 },
    );
  }
  return null;
}

export async function enforceMonthlyQuota(user: {
  id: string;
  plan: PlanId;
}): Promise<NextResponse | null> {
  const limit = PLAN_LIMITS[user.plan].monthlyPortfolios;
  if (limit === -1) return null;
  const used = await prisma.portfolio.count({
    where: { userId: user.id, createdAt: { gte: startOfMonth() } },
  });
  if (used >= limit) {
    return NextResponse.json(
      {
        error: `You have used your monthly limit of ${limit} portfolios on the ${user.plan} plan.`,
        upgrade: true,
      },
      { status: 403 },
    );
  }
  return null;
}
