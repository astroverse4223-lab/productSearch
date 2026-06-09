import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { linkId } = body;

  if (!linkId) {
    return NextResponse.json({ error: "linkId required" }, { status: 400 });
  }

  const link = await db.affiliateLink.findUnique({ where: { id: linkId } });
  if (!link || !link.active) {
    return NextResponse.json({ error: "Link not found" }, { status: 404 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") || undefined;
  const userAgent = req.headers.get("user-agent") || undefined;
  const referer = req.headers.get("referer") || undefined;

  await db.affiliateClick.create({
    data: {
      linkId,
      ip,
      userAgent,
      referer,
    },
  });

  return NextResponse.json({ url: link.url });
}
