import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { z } from "zod";

const reviewSchema = z.object({
  productId: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string().optional(),
  body: z.string().min(10),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Sign in to leave a review" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const existing = await db.review.findFirst({
    where: { productId: parsed.data.productId, userId: session.user.id },
  });

  if (existing) {
    return NextResponse.json({ error: "You already reviewed this product" }, { status: 409 });
  }

  const review = await db.review.create({
    data: {
      ...parsed.data,
      userId: session.user.id,
    },
    include: { user: { select: { name: true, image: true } } },
  });

  // Update product aggregate rating
  const reviews = await db.review.findMany({ where: { productId: parsed.data.productId } });
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

  await db.product.update({
    where: { id: parsed.data.productId },
    data: { rating: Math.round(avgRating * 10) / 10, reviewCount: reviews.length },
  });

  return NextResponse.json(review, { status: 201 });
}
