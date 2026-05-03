import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { requireUser, enforceFeature } from "@/lib/plan-guard";
import { prisma } from "@/lib/prisma";
import { appUrl } from "@/lib/utils";

export const runtime = "nodejs";

let _resend: Resend | null = null;
function client() {
  if (!_resend) {
    if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY missing");
    _resend = new Resend(process.env.RESEND_API_KEY);
  }
  return _resend;
}

function template(opts: {
  agentName?: string;
  agency?: string;
  contact?: string;
  propertyAddress: string;
  propertyPrice?: string;
  shareUrl: string;
  pdfUrl?: string;
}) {
  const { agentName, agency, contact, propertyAddress, propertyPrice, shareUrl, pdfUrl } = opts;
  const initial = (agentName ?? "E").trim().charAt(0).toUpperCase();
  return `<!doctype html><html><body style="margin:0;background:#0d0c0a;font-family:Helvetica,Arial,sans-serif;color:#f4f0e6">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0d0c0a;padding:40px 0">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="background:#141210;border:1px solid rgba(196,154,60,.15);border-radius:12px;overflow:hidden">
  <tr><td style="padding:24px 32px;border-bottom:1px solid rgba(196,154,60,.15)">
    <table width="100%"><tr>
      <td>
        <span style="display:inline-block;width:32px;height:32px;background:#c49a3c;border-radius:6px;color:#0d0c0a;text-align:center;line-height:32px;font-family:Georgia,serif;font-size:18px;font-weight:700">E</span>
        <span style="margin-left:10px;font-family:Georgia,serif;color:#fbf9f4;font-size:16px">Estate Pro</span>
      </td>
      <td align="right" style="font-family:ui-monospace,Menlo,monospace;font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:#c49a3c">Private listing</td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:32px">
    <p style="font-family:ui-monospace,Menlo,monospace;font-size:10px;letter-spacing:.22em;color:#c49a3c;text-transform:uppercase;margin:0 0 8px">${escape(propertyAddress)}</p>
    <h1 style="font-family:Georgia,serif;font-size:22px;line-height:1.2;color:#fbf9f4;margin:0 0 6px">A private viewing of your next home.</h1>
    ${
      propertyPrice
        ? `<p style="font-family:Georgia,serif;font-size:18px;color:#c49a3c;margin:0 0 24px">${escape(propertyPrice)}</p>`
        : `<p style="margin:0 0 24px"></p>`
    }
    <p style="font-size:14px;line-height:1.6;color:#e8dfcb;margin:0 0 24px">
      I've put together a short, considered portfolio for this listing. It's the easiest way to explore the property at your pace — and to share with anyone you'd want a second opinion from.
    </p>
    <table cellpadding="0" cellspacing="0">
      <tr><td style="background:#1c1916;border:1px solid rgba(196,154,60,.25);border-radius:6px">
        <a href="${shareUrl}" style="display:inline-block;padding:12px 22px;font-family:Helvetica,Arial,sans-serif;font-size:14px;color:#fbf9f4;text-decoration:none">View digital report →</a>
      </td>${
        pdfUrl
          ? `<td width="10"></td><td style="background:#c49a3c;border-radius:6px"><a href="${pdfUrl}" style="display:inline-block;padding:12px 22px;font-family:Helvetica,Arial,sans-serif;font-size:14px;color:#0d0c0a;text-decoration:none;font-weight:600">Download PDF ↓</a></td>`
          : ""
      }</tr>
    </table>
    <table style="margin-top:32px;padding-top:24px;border-top:1px solid rgba(196,154,60,.15);width:100%"><tr>
      <td style="vertical-align:top">
        <span style="display:inline-block;width:36px;height:36px;background:#26221d;color:#c49a3c;border-radius:50%;text-align:center;line-height:36px;font-family:Georgia,serif">${initial}</span>
      </td>
      <td style="padding-left:12px;font-size:13px;color:#cfc1a0;line-height:1.5">
        <strong style="color:#fbf9f4">${escape(agentName ?? "Your agent")}</strong>${
          agency ? ` · ${escape(agency)}` : ""
        }<br/>${escape(contact ?? "")}
      </td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:18px 32px;background:#0d0c0a;color:#7d6121;font-size:11px;font-family:ui-monospace,Menlo,monospace;letter-spacing:.18em;text-transform:uppercase;text-align:center">
    Sent via Estate Pro
  </td></tr>
</table></td></tr></table></body></html>`;
}

function escape(s: string) {
  return (s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(req: NextRequest) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const blocked = await enforceFeature(guard.user, "emailDelivery");
  if (blocked) return blocked;

  const body = await req.json().catch(() => null);
  if (!body?.to || !body?.portfolioId || !body?.shareToken) {
    return NextResponse.json({ error: "to, portfolioId, shareToken required" }, { status: 400 });
  }

  const owned = await prisma.portfolio.findFirst({
    where: { id: body.portfolioId, userId: guard.user.id },
    select: { id: true },
  });
  if (!owned) return NextResponse.json({ error: "Portfolio not found" }, { status: 404 });

  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json(
      { error: "Email is not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL." },
      { status: 500 },
    );
  }

  const html = template({
    agentName: body.agentName,
    agency: body.agency,
    contact: body.contact,
    propertyAddress: body.propertyAddress ?? "",
    propertyPrice: body.propertyPrice,
    shareUrl: appUrl(`/listing/${body.shareToken}`),
    pdfUrl: body.pdfUrl,
  });

  try {
    await client().emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev",
      to: body.to,
      subject: body.subject ?? `${body.propertyAddress ?? "Your listing"} — Private viewing`,
      html,
    });
  } catch (err) {
    console.error("[email] send failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Email send failed" },
      { status: 502 },
    );
  }

  await prisma.export.create({
    data: {
      userId: guard.user.id,
      portfolioId: owned.id,
      type: "email",
      sentTo: body.to,
    },
  });

  return NextResponse.json({ ok: true });
}
