import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { StarRating } from "@/components/ui/StarRating";
import { formatPrice, parseArr } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = await db.category.findUnique({ where: { slug } });
  if (!cat) return {};
  return buildMetadata({
    title: cat.metaTitle || `Best ${cat.name} - Reviews & Comparisons`,
    description: cat.metaDesc || cat.description || undefined,
    path: `/categories/${slug}`,
  });
}

export const revalidate = 3600;

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await db.category.findUnique({ where: { slug } });
  if (!category) notFound();

  const [products, articles] = await Promise.all([
    db.product.findMany({
      where: { categoryId: category.id, publishedAt: { not: null } },
      include: { affiliateLinks: { where: { active: true }, take: 1 } },
      orderBy: [{ editorChoice: "desc" }, { rating: "desc" }],
      take: 12,
    }),
    db.comparisonArticle.findMany({
      where: { categoryId: category.id, published: true },
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
      take: 6,
    }),
  ]);

  return (
    <div className="container-max section-padding py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/categories" className="hover:text-foreground">Categories</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">{category.name}</span>
      </nav>

      {/* Category header */}
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold mb-3">Best {category.name}</h1>
        {category.description && (
          <p className="text-lg text-muted-foreground max-w-2xl">{category.description}</p>
        )}
      </div>

      {/* Comparison guides */}
      {articles.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Comparison Guides</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {articles.map((article) => (
              <Link key={article.id} href={`/compare/${article.slug}`}>
                <Card className="group card-hover overflow-hidden h-full">
                  {article.image && (
                    <div className="relative h-40 bg-muted overflow-hidden">
                      <Image src={article.image} alt={article.title} fill className="object-cover transition-transform group-hover:scale-105" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                    </div>
                  )}
                  <CardContent className="p-4">
                    {article.featured && <Badge variant="editor" className="mb-2 text-xs">Featured</Badge>}
                    <h3 className="font-semibold text-sm group-hover:text-brand-500 transition-colors line-clamp-2">
                      {article.title}
                    </h3>
                    {article.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{article.description}</p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Products grid */}
      <section>
        <h2 className="text-2xl font-bold mb-6">All {category.name} Products</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map((product) => (
            <Link key={product.id} href={`/products/${product.slug}`}>
              <Card className="group card-hover overflow-hidden h-full flex flex-col">
                <div className="relative h-48 bg-muted overflow-hidden">
                  {parseArr(product.images as any)[0] ? (
                    <Image
                      src={parseArr(product.images as any)[0]}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">📦</div>
                  )}
                  {product.editorChoice && (
                    <Badge variant="editor" className="absolute top-2 left-2 text-xs">⭐ Editor's Choice</Badge>
                  )}
                </div>
                <CardContent className="p-4 flex flex-col flex-1">
                  <p className="text-xs text-brand-500 font-medium mb-1">
                    {product.brand}
                  </p>
                  <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-brand-500 transition-colors mb-2">
                    {product.name}
                  </h3>
                  <StarRating rating={product.rating || 0} count={product.reviewCount} showCount size="sm" className="mb-2" />
                  <div className="mt-auto">
                    {product.price && (
                      <p className="text-lg font-bold">{formatPrice(product.price)}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {!products.length && (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-lg">No products found in this category yet.</p>
            <p className="text-sm mt-2">Check back soon — we're always adding new reviews!</p>
          </div>
        )}
      </section>
    </div>
  );
}
