import Link from "next/link";
import { db } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Plus, Edit, ExternalLink, Eye } from "lucide-react";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const articles = await db.comparisonArticle.findMany({
    include: {
      category: true,
      _count: { select: { products: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Comparison Articles</h2>
          <p className="text-sm text-muted-foreground">{articles.length} total articles</p>
        </div>
        <Button asChild>
          <Link href="/admin/articles/new">
            <Plus className="h-4 w-4" />
            New Article
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Title</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Category</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Products</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Views</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Status</th>
                  <th className="text-right px-4 py-3 text-sm font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((a) => (
                  <tr key={a.id} className="border-b border-border hover:bg-muted/30 transition-colors last:border-0">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium line-clamp-1 max-w-[280px]">{a.title}</p>
                      {a.featured && <Badge variant="editor" className="text-xs mt-1">Featured</Badge>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-muted-foreground">{a.category?.name || "—"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm">{a._count.products}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                        {formatNumber(a.viewCount)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={a.published ? "success" : "warning"} className="text-xs">
                        {a.published ? "Published" : "Draft"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/admin/articles/${a.id}/edit`}>
                            <Edit className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                        {a.published && (
                          <Button asChild variant="ghost" size="sm">
                            <Link href={`/compare/${a.slug}`} target="_blank">
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!articles.length && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                      No articles yet. <Link href="/admin/articles/new" className="text-brand-500 underline">Create your first article</Link>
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
