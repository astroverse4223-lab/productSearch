import { db } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StarRating } from "@/components/ui/StarRating";
import { formatPrice, parseArr } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";
import { SearchBar } from "@/components/search/SearchBar";
import { Search } from "lucide-react";
import type { Metadata } from "next";

interface Props {
  searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  return buildMetadata({
    title: q ? `Search: "${q}"` : "Search Products & Reviews",
    description: q ? `Search results for "${q}" on BestPickPro.` : undefined,
    path: q ? `/search?q=${encodeURIComponent(q)}` : "/search",
    noIndex: true,
  });
}

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;

  if (!q || q.length < 2) {
    return (
      <div className="container-max section-padding py-16">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-4">Search BestPickPro</h1>
          <p className="text-muted-foreground mb-8">Search for products, comparisons, and categories.</p>
          <SearchBar />
        </div>
      </div>
    );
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
      include: { category: true, affiliateLinks: { where: { active: true }, take: 1 } },
      orderBy: { rating: "desc" },
      take: 24,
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
      take: 9,
    }),
    db.category.findMany({
      where: { name: { contains: q } },
      include: { _count: { select: { products: true } } },
    }),
  ]);

  const totalResults = products.length + articles.length + categories.length;

  return (
    <div className="container-max section-padding py-8">
      <div className="mb-8">
        <SearchBar className="max-w-2xl" />
        <p className="text-muted-foreground text-sm mt-3">
          {totalResults === 0 ? "No results for" : `${totalResults} results for`}{" "}
          <strong className="text-foreground">"{q}"</strong>
        </p>
      </div>

      {totalResults === 0 && (
        <div className="text-center py-20">
          <Search className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
          <h2 className="text-xl font-bold mb-2">No results found</h2>
          <p className="text-muted-foreground">Try different keywords or browse our categories.</p>
          <Link href="/categories" className="inline-block mt-4 text-brand-500 hover:underline">Browse all categories</Link>
        </div>
      )}

      {categories.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4">Categories</h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <Link key={cat.id} href={`/categories/${cat.slug}`}>
                <Badge variant="outline" className="text-sm py-2 px-4 hover:bg-accent cursor-pointer">
                  {cat.name} ({(cat as any)._count?.products} products)
                </Badge>
              </Link>
            ))}
          </div>
        </section>
      )}

      {articles.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4">Comparison Guides</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {articles.map((a) => (
              <Link key={a.id} href={`/compare/${a.slug}`}>
                <Card className="group card-hover">
                  <CardContent className="p-4">
                    {a.category && <Badge variant="info" className="text-xs mb-2">{a.category.name}</Badge>}
                    <h3 className="text-sm font-semibold group-hover:text-brand-500 transition-colors">{a.title}</h3>
                    {a.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{a.description}</p>}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section>
          <h2 className="text-xl font-bold mb-4">Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`}>
                <Card className="group card-hover overflow-hidden h-full flex flex-col">
                  <div className="relative h-44 bg-muted overflow-hidden">
                    {parseArr(p.images as any)[0] ? (
                      <Image src={parseArr(p.images as any)[0]} alt={p.name} fill className="object-cover transition-transform group-hover:scale-105" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl">📦</div>
                    )}
                  </div>
                  <CardContent className="p-4 flex flex-col flex-1">
                    <p className="text-xs text-brand-500 font-medium">{p.category.name}</p>
                    <h3 className="text-sm font-semibold mt-1 line-clamp-2 group-hover:text-brand-500 transition-colors">{p.name}</h3>
                    <StarRating rating={p.rating || 0} size="sm" className="mt-2" />
                    <div className="mt-auto pt-2">
                      {p.price && <p className="text-base font-bold">{formatPrice(p.price)}</p>}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
