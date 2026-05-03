import { NextRequest, NextResponse } from "next/server";
import { requireUser, enforceFeature } from "@/lib/plan-guard";
import { prisma } from "@/lib/prisma";
import { uploadBuffer } from "@/lib/cloudinary";

export const runtime = "nodejs";
export const maxDuration = 60;

async function htmlToPdf(html: string): Promise<Buffer> {
  // Lazy-import to keep cold start low.
  const isVercel = !!process.env.VERCEL;
  if (isVercel) {
    const chromium = (await import("@sparticuz/chromium")).default;
    const puppeteer = await import("puppeteer-core");
    const browser = await puppeteer.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath: await chromium.executablePath(),
      headless: chromium.headless,
    });
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: "networkidle0" });
      return Buffer.from(
        await page.pdf({
          format: "A4",
          printBackground: true,
          margin: { top: "12mm", right: "12mm", bottom: "12mm", left: "12mm" },
        }),
      );
    } finally {
      await browser.close();
    }
  }

  // Local: try regular puppeteer if installed; otherwise rely on puppeteer-core + bundled chromium.
  const puppeteer = await import("puppeteer-core");
  const chromium = (await import("@sparticuz/chromium")).default;
  const browser = await puppeteer.launch({
    args: [...chromium.args, "--no-sandbox", "--disable-setuid-sandbox"],
    defaultViewport: chromium.defaultViewport,
    executablePath: await chromium.executablePath(),
    headless: true,
  });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    return Buffer.from(
      await page.pdf({
        format: "A4",
        printBackground: true,
        margin: { top: "12mm", right: "12mm", bottom: "12mm", left: "12mm" },
      }),
    );
  } finally {
    await browser.close();
  }
}

export async function POST(req: NextRequest) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const blocked = await enforceFeature(guard.user, "pdfExport");
  if (blocked) return blocked;

  const body = await req.json().catch(() => null);
  if (!body?.htmlContent || !body?.portfolioId) {
    return NextResponse.json({ error: "htmlContent and portfolioId required." }, { status: 400 });
  }

  const owned = await prisma.portfolio.findFirst({
    where: { id: body.portfolioId, userId: guard.user.id },
    select: { id: true },
  });
  if (!owned) return NextResponse.json({ error: "Portfolio not found." }, { status: 404 });

  let pdf: Buffer;
  try {
    pdf = await htmlToPdf(body.htmlContent);
  } catch (err) {
    console.error("[pdf] render failed:", err);
    return NextResponse.json(
      { error: "PDF rendering failed. Try again or fall back to browser print." },
      { status: 500 },
    );
  }

  const filename = (body.filename ?? `portfolio-${owned.id}`).replace(/[^a-z0-9-_]/gi, "-");
  const url = await uploadBuffer(
    pdf,
    `estate-pro/pdfs/${guard.user.id}`,
    filename,
    "raw",
  );

  if (!url) {
    return NextResponse.json(
      {
        error:
          "Cloudinary not configured. PDF rendered, but cannot host it. Set CLOUDINARY_* env vars.",
      },
      { status: 500 },
    );
  }

  await prisma.export.create({
    data: {
      userId: guard.user.id,
      portfolioId: owned.id,
      type: "pdf",
      fileUrl: url,
    },
  });

  return NextResponse.json({ url, filename: `${filename}.pdf` });
}
