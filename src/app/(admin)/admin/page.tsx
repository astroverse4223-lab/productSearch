import { db } from "@/lib/db";
import { formatPrice, formatNumber } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  Package, FolderOpen, BarChart2, MousePointerClick,
  DollarSign, Users, TrendingUp, ArrowUpRight,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function getStats() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalProducts,
    totalCategories,
    totalArticles,
    totalSubscribers,
    totalClicks,
    recentClicks,
    revenueResult,
    recentRevenueResult,
    recentProducts,
    topArticles,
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
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { category: true },
    }),
    db.comparisonArticle.findMany({
      where: { published: true },
      orderBy: { viewCount: "desc" },
      take: 5,
      include: { category: true },
    }),
  ]);

  return {
    totalProducts,
    totalCategories,
    totalArticles,
    totalSubscribers,
    totalClicks,
    recentClicks,
    totalRevenue: revenueResult._sum.revenue || 0,
    recentRevenue: recentRevenueResult._sum.revenue || 0,
    recentProducts,
    topArticles,
  };
}

export default async function AdminDashboard() {
  const stats = await getStats();

  const statCards = [
    { label: "Total Products", value: formatNumber(stats.totalProducts), icon: Package, color: "text-blue-500", bg: "bg-blue-500/10", href: "/admin/products" },
    { label: "Categories", value: formatNumber(stats.totalCategories), icon: FolderOpen, color: "text-purple-500", bg: "bg-purple-500/10", href: "/admin/categories" },
    { label: "Published Guides", value: formatNumber(stats.totalArticles), icon: BarChart2, color: "text-emerald-500", bg: "bg-emerald-500/10", href: "/admin/articles" },
    { label: "Subscribers", value: formatNumber(stats.totalSubscribers), icon: Users, color: "text-amber-500", bg: "bg-amber-500/10", href: "/admin/users" },
    { label: "Total Clicks", value: formatNumber(stats.totalClicks), icon: MousePointerClick, color: "text-brand-500", bg: "bg-brand-500/10", href: "/admin/analytics" },
    { label: "30-Day Clicks", value: formatNumber(stats.recentClicks), icon: TrendingUp, color: "text-indigo-500", bg: "bg-indigo-500/10", href: "/admin/analytics" },
    { label: "Total Revenue", value: formatPrice(stats.totalRevenue), icon: DollarSign, color: "text-green-500", bg: "bg-green-500/10", href: "/admin/analytics" },
    { label: "30-Day Revenue", value: formatPrice(stats.recentRevenue), icon: ArrowUpRight, color: "text-teal-500", bg: "bg-teal-500/10", href: "/admin/analytics" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold">Dashboard Overview</h2>
        <p className="text-muted-foreground text-sm mt-1">Welcome back! Here's what's happening with your site.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                      <Icon className={`h-5 w-5 ${stat.color}`} />
                    </div>
                  </div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent products */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Recent Products</CardTitle>
              <Link href="/admin/products" className="text-xs text-brand-500 hover:underline">View all</Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium line-clamp-1">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.category.name}</p>
                  </div>
                  <div className="text-right">
                    {p.price && <p className="text-sm font-semibold">{formatPrice(p.price)}</p>}
                    <p className="text-xs text-muted-foreground">⭐ {p.rating}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top articles */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Top Comparison Guides</CardTitle>
              <Link href="/admin/articles" className="text-xs text-brand-500 hover:underline">View all</Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.topArticles.map((a) => (
                <div key={a.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div className="min-w-0 mr-3">
                    <p className="text-sm font-medium line-clamp-1">{a.title}</p>
                    <p className="text-xs text-muted-foreground">{a.category?.name || "Uncategorized"}</p>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground shrink-0">
                    {formatNumber(a.viewCount)} views
                  </span>
                </div>
              ))}
              {!stats.topArticles.length && (
                <p className="text-sm text-muted-foreground text-center py-4">No articles published yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Add Product", href: "/admin/products/new", icon: "+" },
              { label: "New Article", href: "/admin/articles/new", icon: "+" },
              { label: "New Blog Post", href: "/admin/blog/new", icon: "+" },
              { label: "View Analytics", href: "/admin/analytics", icon: "📊" },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center gap-2 p-3 rounded-xl border border-border hover:bg-accent transition-colors text-sm font-medium"
              >
                <span>{action.icon}</span>
                {action.label}
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
