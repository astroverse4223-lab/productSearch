import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get("page") || "1");
  const pageSize = Number(searchParams.get("pageSize") || "9");
  const category = searchParams.get("category");
  const featured = searchParams.get("featured");

  const where: any = { published: true };
  if (category) where.category = { slug: category };
  if (featured === "true") where.featured = true;

  const [data, total] = await Promise.all([
    db.comparisonArticle.findMany({
      where,
      include: {
        category: true,
        tags: true,
        _count: { select: { products: true } },
      },
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.comparisonArticle.count({ where }),
  ]);

  return NextResponse.json({ data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !["ADMIN", "SUPER_ADMIN", "EDITOR"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { productIds, tagIds, ...articleData } = body;

  const article = await db.comparisonArticle.create({
    data: {
      ...articleData,
      publishedAt: articleData.published ? new Date() : null,
      products: productIds
        ? {
            create: productIds.map((id: string, i: number) => ({
              productId: id,
              sortOrder: i + 1,
              rank: i + 1,
            })),
          }
        : undefined,
      tags: tagIds ? { connect: tagIds.map((id: string) => ({ id })) } : undefined,
    },
    include: { category: true, products: { include: { product: true } }, tags: true },
  });

  return NextResponse.json(article, { status: 201 });
}
