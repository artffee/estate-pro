import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, enforceMonthlyQuota } from "@/lib/plan-guard";
import { analyzeImages, fallbackCopy, generateCopy } from "@/lib/claude";
import { uploadBase64 } from "@/lib/cloudinary";
import { PLAN_LIMITS } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;
  const { user } = guard;

  const quota = await enforceMonthlyQuota(user);
  if (quota) return quota;

  const body = await req.json().catch(() => null);
  if (!body?.property?.address) {
    return NextResponse.json({ error: "Property address is required." }, { status: 400 });
  }

  const property = body.property;
  const brand = body.brand ?? {};
  const images: string[] = Array.isArray(body.images) ? body.images.slice(0, 20) : [];
  const mode = body.mode ?? "professional";
  const style = body.style ?? "luxury";
  const tone = body.tone ?? "luxury";

  const limits = PLAN_LIMITS[user.plan];
  const visionAllowed = limits.vision && images.length > 0;

  // 1. Vision (Pro+)
  const vision = visionAllowed ? await analyzeImages(images) : null;

  // 2. Copy
  let copy;
  try {
    copy = await generateCopy(property, brand, vision, { mode, style, tone });
  } catch (err) {
    console.error("[report] copy error:", err);
    copy = fallbackCopy(property, brand);
  }

  // 3. Persist
  const portfolio = await prisma.portfolio.create({
    data: {
      userId: user.id,
      title: copy.headline,
      address: property.address,
      price: property.price ?? null,
      beds: property.beds ?? null,
      baths: property.baths ?? null,
      sqft: property.sqft ?? null,
      yearBuilt: property.yearBuilt ?? null,
      mode,
      template: body.template ?? "classic",
      copyData: JSON.stringify(copy),
      visionData: vision ? JSON.stringify(vision) : null,
    },
    select: { id: true, shareToken: true },
  });

  // 4. Cloudinary uploads (parallel, non-blocking failures)
  const folder = `estate-pro/portfolios/${portfolio.id}`;
  const uploadResults = await Promise.allSettled(
    images.slice(0, 10).map((img) => uploadBase64(img, folder)),
  );
  const imageUrls = uploadResults
    .filter((r): r is PromiseFulfilledResult<string | null> => r.status === "fulfilled")
    .map((r) => r.value)
    .filter((u): u is string => Boolean(u));

  if (imageUrls.length) {
    await prisma.portfolio.update({
      where: { id: portfolio.id },
      data: { imageUrls: JSON.stringify(imageUrls) },
    });
  }

  return NextResponse.json({
    portfolioId: portfolio.id,
    shareToken: portfolio.shareToken,
    copy,
    vision,
    imageUrls,
  });
}
