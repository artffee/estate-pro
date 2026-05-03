import { NextRequest } from "next/server";
import QRCode from "qrcode";
import { appUrl } from "@/lib/utils";

export const runtime = "nodejs";

export async function GET(
  _req: NextRequest,
  { params }: { params: { token: string } },
) {
  const png = await QRCode.toBuffer(appUrl(`/listing/${params.token}`), {
    type: "png",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 512,
    color: { dark: "#0d0c0a", light: "#fbf9f4" },
  });
  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
