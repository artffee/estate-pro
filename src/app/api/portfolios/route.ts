import { NextResponse } from "next/server";
import { requireUser } from "@/lib/plan-guard";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const portfolios = await prisma.portfolio.findMany({
    where: { userId: guard.user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      title: true,
      address: true,
      price: true,
      mode: true,
      template: true,
      shareToken: true,
      viewCount: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ portfolios });
}
