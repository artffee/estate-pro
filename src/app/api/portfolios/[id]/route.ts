import { NextResponse } from "next/server";
import { requireUser } from "@/lib/plan-guard";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const owned = await prisma.portfolio.findFirst({
    where: { id: params.id, userId: guard.user.id },
    select: { id: true },
  });
  if (!owned) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.portfolio.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
