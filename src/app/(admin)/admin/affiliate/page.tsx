import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatNumber } from "@/lib/utils";
import { Link2, MousePointerClick } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminAffiliatePage() {
  const links = await db.affiliateLink.findMany({
    include: {
      product: { select: { name: true, slug: true, category: { select: { name: true } } } },
      _count: { select: { clicks: true } },
    },
    orderBy: { clicks: { _count: "desc" } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Affiliate Links</h2>
        <p className="text-sm text-muted-foreground">{links.length} affiliate links across all products</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Product</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Network</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Label</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Commission</th>
                  <th className="text-right px-4 py-3 text-sm font-medium text-muted-foreground">Clicks</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {links.map((link) => (
                  <tr key={link.id} className="border-b border-border hover:bg-muted/30 transition-colors last:border-0">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium">{link.product.name}</p>
                      <p className="text-xs text-muted-foreground">{link.product.category.name}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={link.network === "AMAZON" ? "warning" : "info"} className="text-xs">
                        {link.network}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-muted-foreground">{link.label || "—"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm">{link.commission ? `${link.commission}%` : "—"}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-bold text-sm flex items-center justify-end gap-1">
                        <MousePointerClick className="h-3.5 w-3.5 text-muted-foreground" />
                        {formatNumber(link._count.clicks)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={link.active ? "success" : "destructive"} className="text-xs">
                        {link.active ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {!links.length && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground text-sm">
                      No affiliate links yet. Add products with affiliate links to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
