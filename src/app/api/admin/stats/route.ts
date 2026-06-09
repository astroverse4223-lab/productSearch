import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalProducts,
    totalCategories,
    totalArticles,
    totalSubscribers,
    allClicks,
    recentClicks,
    totalRevenueResult,
    recentRevenueResult,
    topProducts,
    clicksByDay,
  ] = await Promise.all([
    db.product.count(),
    db.category.count(),
    db.comparisonArticle.count({ where: { published: true } }),
    db.newsletterSubscriber.count({ where: { confirmed: true } }),
    db.affiliateClick.count(),
    db.affiliateClick.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    db.affiliateClick.aggregate({ _sum: { revenue: true } }),
    db.affiliateClick.aggregate({
      where: { createdAt: { gte: thirtyDaysAgo } },
      _sum: { revenue: true },
    }),
    db.product.findMany({
      orderBy: { reviewCount: "desc" },
      take: 5,
      include: { affiliateLinks: { include: { _count: { select: { clicks: true } } } } },
    }),
    db.affiliateClick.groupBy({
      by: ["createdAt"],
      where: { createdAt: { gte: thirtyDaysAgo } },
      _count: true,
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return NextResponse.json({
    totalProducts,
    totalCategories,
    totalArticles,
    totalSubscribers,
    totalClicks: allClicks,
    recentClicks,
    totalRevenue: totalRevenueResult._sum.revenue || 0,
    recentRevenue: recentRevenueResult._sum.revenue || 0,
    topProducts,
    clicksByDay: clicksByDay.slice(-30),
  });
}
