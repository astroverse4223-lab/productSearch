import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export async function GET(req: NextRequest) {
  const token = new URL(req.url).searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(new URL("/?newsletter=invalid", req.url));
  }

  const sub = await db.newsletterSubscriber.findUnique({ where: { token } });
  if (!sub) {
    return NextResponse.redirect(new URL("/?newsletter=invalid", req.url));
  }

  await db.newsletterSubscriber.update({
    where: { token },
    data: { confirmed: true, token: null },
  });

  return NextResponse.redirect(new URL("/?newsletter=confirmed", req.url));
}
