import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendEmail, newsletterConfirmHtml } from "@/lib/email";
import crypto from "crypto";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  firstName: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const { email, firstName } = parsed.data;
  const token = crypto.randomBytes(32).toString("hex");

  await db.newsletterSubscriber.upsert({
    where: { email },
    update: { token, firstName },
    create: { email, firstName, token, confirmed: false },
  });

  await sendEmail({
    to: email,
    subject: "Confirm your BestPickPro subscription",
    html: newsletterConfirmHtml(token),
  }).catch(() => {});

  return NextResponse.json({ success: true });
}
