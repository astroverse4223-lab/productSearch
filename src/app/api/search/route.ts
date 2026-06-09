import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const limit = Number(searchParams.get("limit") || "10");

  if (!q || q.length < 2) {
    return NextResponse.json({ products: [], articles: [], categories: [], total: 0 });
  }

  const [products, articles, categories] = await Promise.all([
    db.product.findMany({
      where: {
        publishedAt: { not: null },
        OR: [
          { name: { contains: q } },
          { brand: { contains: q } },
          { description: { contains: q } },
        ],
      },
      include: { category: true },
      take: limit,
      orderBy: { rating: "desc" },
    }),
    db.comparisonArticle.findMany({
      where: {
        published: true,
        OR: [
          { title: { contains: q } },
          { description: { contains: q } },
        ],
      },
      include: { category: true },
      take: limit / 2,
    }),
    db.category.findMany({
      where: {
        OR: [
          { name: { contains: q } },
          { description: { contains: q } },
        ],
      },
      take: 5,
    }),
  ]);

  return NextResponse.json({
    products,
    articles,
    categories,
    total: products.length + articles.length + categories.length,
  });
}
