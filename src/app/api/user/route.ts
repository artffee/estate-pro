import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const { userId } = auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const cu = await currentUser();
  const email = cu?.emailAddresses[0]?.emailAddress ?? `${userId}@unknown`;
  const name =
    [cu?.firstName, cu?.lastName].filter(Boolean).join(" ") || cu?.username || null;

  const user = await prisma.user.upsert({
    where: { clerkId: userId },
    update: { email, name: name ?? undefined },
    create: { clerkId: userId, email, name },
    select: { id: true, plan: true, email: true, name: true, stripeCurrentPeriodEnd: true },
  });

  return NextResponse.json(user);
}
