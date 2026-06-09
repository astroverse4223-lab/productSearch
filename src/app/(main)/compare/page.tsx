import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { BarChart2, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Product Comparisons & Buying Guides",
  description: "Expert-tested, side-by-side product comparisons. Find the best products in every category with our comprehensive guides.",
  path: "/compare",
});

export const revalidate = 3600;

export default async function ComparePage() {
  const articles = await db.comparisonArticle.findMany({
    where: { published: true },
    include: {
      category: true,
      _count: { select: { products: true } },
    },
    orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
  });

  return (
    <div className="container-max section-padding py-12">
      <div className="text-center mb-12">
        <Badge variant="info" className="mb-4">Comparison Guides</Badge>
        <h1 className="text-4xl font-extrabold mb-4">Expert Product Comparisons</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          We test and compare hundreds of products so you can make informed buying decisions. Find the best in every category.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article) => (
          <Link key={article.id} href={`/compare/${article.slug}`}>
            <Card className="group card-hover overflow-hidden h-full flex flex-col">
              <div className="relative h-48 bg-muted overflow-hidden">
                {article.image ? (
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-500/10 to-brand-700/10">
                    <BarChart2 className="h-12 w-12 text-brand-500/30" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                {article.featured && (
                  <Badge variant="editor" className="absolute top-3 left-3 text-xs">⭐ Featured</Badge>
                )}
                {article.category && (
                  <Badge variant="info" className="absolute top-3 right-3 text-xs">{article.category.name}</Badge>
                )}
              </div>
              <CardContent className="p-5 flex flex-col flex-1">
                <h2 className="font-bold text-base leading-snug mb-2 group-hover:text-brand-500 transition-colors line-clamp-2">
                  {article.title}
                </h2>
                {article.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{article.description}</p>
                )}
                <div className="mt-auto flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {article._count.products} products compared
                  </span>
                  <span className="text-sm font-medium text-brand-500 flex items-center gap-1">
                    Read guide <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}

        {!articles.length && (
          <div className="col-span-3 text-center py-20 text-muted-foreground">
            <BarChart2 className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No comparison guides published yet. Check back soon!</p>
          </div>
        )}
      </div>
    </div>
  );
}
