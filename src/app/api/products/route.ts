import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get("page") || "1");
  const pageSize = Number(searchParams.get("pageSize") || "12");
  const category = searchParams.get("category");
  const featured = searchParams.get("featured");
  const trending = searchParams.get("trending");
  const search = searchParams.get("q");
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const minRating = searchParams.get("minRating");
  const sortBy = searchParams.get("sortBy") || "createdAt";
  const order = searchParams.get("order") || "desc";

  const where: any = {
    publishedAt: { not: null },
  };

  if (category) where.category = { slug: category };
  if (featured === "true") where.featured = true;
  if (trending === "true") where.trending = true;
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
      { brand: { contains: search } },
    ];
  }
  if (minPrice) where.price = { ...where.price, gte: Number(minPrice) };
  if (maxPrice) where.price = { ...where.price, lte: Number(maxPrice) };
  if (minRating) where.rating = { gte: Number(minRating) };

  const validSortFields = ["createdAt", "price", "rating", "reviewCount", "name"];
  const sortField = validSortFields.includes(sortBy) ? sortBy : "createdAt";

  const [data, total] = await Promise.all([
    db.product.findMany({
      where,
      include: {
        category: true,
        affiliateLinks: { where: { active: true }, take: 1 },
        _count: { select: { reviews: true } },
      },
      orderBy: { [sortField]: order as "asc" | "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.product.count({ where }),
  ]);

  return NextResponse.json({
    data,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  const product = await db.product.create({
    data: {
      ...body,
      publishedAt: body.published ? new Date() : null,
    },
    include: { category: true },
  });

  return NextResponse.json(product, { status: 201 });
}
