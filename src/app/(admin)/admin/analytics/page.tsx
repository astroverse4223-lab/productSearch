import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatPrice, formatNumber } from "@/lib/utils";
import { MousePointerClick, DollarSign, TrendingUp, Link2, ArrowUpRight } from "lucide-react";

export const dynamic = "force-dynamic";

async function getAnalytics() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalClicks,
    last30DaysClicks,
    last7DaysClicks,
    totalRevenue,
    last30DaysRevenue,
    conversions,
    topLinks,
  ] = await Promise.all([
    db.affiliateClick.count(),
    db.affiliateClick.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    db.affiliateClick.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    db.affiliateClick.aggregate({ _sum: { revenue: true } }),
    db.affiliateClick.aggregate({
      where: { createdAt: { gte: thirtyDaysAgo } },
      _sum: { revenue: true },
    }),
    db.affiliateClick.count({ where: { converted: true } }),
    db.affiliateLink.findMany({
      include: {
        product: { select: { name: true, slug: true } },
        _count: { select: { clicks: true } },
      },
      orderBy: { clicks: { _count: "desc" } },
      take: 10,
    }),
  ]);

  return {
    totalClicks,
    last30DaysClicks,
    last7DaysClicks,
    totalRevenue: totalRevenue._sum.revenue || 0,
    last30DaysRevenue: last30DaysRevenue._sum.revenue || 0,
    conversions,
    conversionRate: totalClicks > 0 ? ((conversions / totalClicks) * 100).toFixed(1) : "0",
    topLinks,
  };
}

export default async function AnalyticsPage() {
  const data = await getAnalytics();

  const kpis = [
    { label: "Total Clicks", value: formatNumber(data.totalClicks), icon: MousePointerClick, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "30-Day Clicks", value: formatNumber(data.last30DaysClicks), icon: TrendingUp, color: "text-indigo-500", bg: "bg-indigo-500/10" },
    { label: "7-Day Clicks", value: formatNumber(data.last7DaysClicks), icon: ArrowUpRight, color: "text-brand-500", bg: "bg-brand-500/10" },
    { label: "Total Revenue", value: formatPrice(data.totalRevenue), icon: DollarSign, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "30-Day Revenue", value: formatPrice(data.last30DaysRevenue), icon: DollarSign, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Conversion Rate", value: `${data.conversionRate}%`, icon: Link2, color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Analytics</h2>
        <p className="text-sm text-muted-foreground">Track affiliate clicks, conversions, and revenue.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardContent className="p-5">
                <div className={`w-10 h-10 rounded-xl ${kpi.bg} flex items-center justify-center mb-3`}>
                  <Icon className={`h-5 w-5 ${kpi.color}`} />
                </div>
                <p className="text-2xl font-bold">{kpi.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{kpi.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Top affiliate links */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top Affiliate Links by Clicks</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Product</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Network</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-muted-foreground">Clicks</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Commission</th>
              </tr>
            </thead>
            <tbody>
              {data.topLinks.map((link) => (
                <tr key={link.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium">{link.product.name}</p>
                    <p className="text-xs text-muted-foreground">{link.label || link.network}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium px-2 py-1 rounded-md bg-muted">{link.network}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-sm font-bold">{formatNumber(link._count.clicks)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-muted-foreground">{link.commission ? `${link.commission}%` : "N/A"}</span>
                  </td>
                </tr>
              ))}
              {!data.topLinks.length && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground text-sm">
                    No affiliate click data yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
