import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { buildMetadata, buildBreadcrumbSchema, buildFaqSchema, buildReviewSchema } from "@/lib/seo";
import { SITE_URL, formatPrice, getDiscountPercent, parseArr } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StarRating } from "@/components/ui/StarRating";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { AffiliateButton } from "@/components/products/AffiliateButton";
import { ComparisonTable } from "@/components/compare/ComparisonTable";
import { FaqAccordion } from "@/components/compare/FaqAccordion";
import { ChevronRight, CheckCircle2, XCircle, Trophy, Gem } from "lucide-react";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await db.comparisonArticle.findUnique({ where: { slug } });
  if (!article) return {};
  return buildMetadata({
    title: article.metaTitle || article.title,
    description: article.metaDesc || article.description || undefined,
    image: article.image || undefined,
    path: `/compare/${slug}`,
    type: "article",
  });
}

export const revalidate = 3600;

async function getArticle(slug: string) {
  return db.comparisonArticle.findUnique({
    where: { slug, published: true },
    include: {
      category: true,
      faqs: { orderBy: { sortOrder: "asc" } },
      tags: true,
      products: {
        orderBy: { rank: "asc" },
        include: {
          product: {
            include: {
              affiliateLinks: { where: { active: true } },
              _count: { select: { reviews: true } },
            },
          },
        },
      },
    },
  });
}

export default async function ComparisonPage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const breadcrumbs = [
    { name: "Home", url: SITE_URL },
    { name: "Comparisons", url: `${SITE_URL}/compare` },
    ...(article.category ? [{ name: article.category.name, url: `${SITE_URL}/categories/${article.category.slug}` }] : []),
    { name: article.title, url: `${SITE_URL}/compare/${slug}` },
  ];

  const jsonLd = [
    buildBreadcrumbSchema(breadcrumbs),
    buildReviewSchema({
      title: article.title,
      description: article.description,
      url: `${SITE_URL}/compare/${slug}`,
      image: article.image,
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
    }),
    ...(article.faqs.length ? [buildFaqSchema(article.faqs)] : []),
  ];

  const products = article.products.map((cp) => cp.product);

  return (
    <>
      {jsonLd.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <div className="container-max section-padding py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6 flex-wrap">
          {breadcrumbs.map((crumb, i) => (
            <span key={crumb.url} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
              {i < breadcrumbs.length - 1 ? (
                <Link href={crumb.url.replace(SITE_URL, "")} className="hover:text-foreground transition-colors">
                  {crumb.name}
                </Link>
              ) : (
                <span className="text-foreground font-medium line-clamp-1">{crumb.name}</span>
              )}
            </span>
          ))}
        </nav>

        {/* Header */}
        <div className="mb-10">
          <div className="flex flex-wrap gap-2 mb-4">
            {article.category && (
              <Badge variant="info">{article.category.name}</Badge>
            )}
            {article.tags.map((tag) => (
              <Badge key={tag.id} variant="outline">{tag.name}</Badge>
            ))}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-4">{article.title}</h1>
          {article.description && (
            <p className="text-lg text-muted-foreground max-w-3xl">{article.description}</p>
          )}
          <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
            <span>{products.length} products compared</span>
            {article.publishedAt && (
              <span>Updated {new Date(article.publishedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
            )}
          </div>
        </div>

        {/* Hero image */}
        {article.image && (
          <div className="relative h-64 sm:h-96 rounded-2xl overflow-hidden mb-12 bg-muted">
            <Image src={article.image} alt={article.title} fill className="object-cover" priority sizes="(max-width: 1280px) 100vw, 1280px" />
          </div>
        )}

        {/* Top picks summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          {products.slice(0, 3).map((product, i) => {
            const badge = i === 0 ? { label: "🏆 Best Overall", variant: "editor" as const } :
                          i === 1 ? { label: "💎 Best Value", variant: "value" as const } :
                                    { label: "🥉 Best Budget", variant: "info" as const };
            return (
              <Card key={product.id} className={i === 0 ? "border-amber-300 dark:border-amber-600 shadow-md" : ""}>
                <CardContent className="p-5">
                  <Badge variant={badge.variant} className="mb-3 text-xs">{badge.label}</Badge>
                  <div className="flex items-start gap-3">
                    {parseArr(product.images as any)[0] && (
                      <div className="relative w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-muted">
                        <Image src={parseArr(product.images as any)[0]} alt={product.name} fill className="object-cover" sizes="64px" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <Link href={`/products/${product.slug}`} className="font-semibold text-sm hover:text-brand-500 transition-colors line-clamp-2">
                        {product.name}
                      </Link>
                      <StarRating rating={product.rating || 0} size="sm" className="mt-1" />
                      {product.price && (
                        <p className="text-base font-bold mt-1">{formatPrice(product.price)}</p>
                      )}
                    </div>
                  </div>
                  {product.affiliateLinks?.[0] && (
                    <AffiliateButton link={product.affiliateLinks[0]} size="sm" className="w-full mt-4" />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Comparison table */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Side-by-Side Comparison</h2>
          <ComparisonTable products={products} />
        </section>

        {/* Individual product reviews */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Detailed Reviews</h2>
          <div className="space-y-8">
            {article.products.map(({ product, rank, notes }) => (
              <Card key={product.id} className="overflow-hidden">
                <div className="flex flex-col lg:flex-row">
                  {parseArr(product.images as any)[0] && (
                    <div className="relative w-full lg:w-64 h-48 lg:h-auto shrink-0 bg-muted">
                      <Image
                        src={parseArr(product.images as any)[0]}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 256px"
                      />
                    </div>
                  )}
                  <CardContent className="p-6 flex-1">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {rank === 1 && <Badge variant="editor"><Trophy className="h-3 w-3" /> Best Overall</Badge>}
                          {product.valuePick && <Badge variant="value"><Gem className="h-3 w-3" /> Value Pick</Badge>}
                          {rank && <span className="text-sm text-muted-foreground">#{rank}</span>}
                        </div>
                        <Link href={`/products/${product.slug}`}>
                          <h3 className="text-xl font-bold hover:text-brand-500 transition-colors">{product.name}</h3>
                        </Link>
                        {product.brand && (
                          <p className="text-sm text-muted-foreground">{product.brand}</p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        {product.price && (
                          <p className="text-2xl font-bold">{formatPrice(product.price)}</p>
                        )}
                        {product.originalPrice && product.originalPrice > (product.price || 0) && (
                          <p className="text-sm text-muted-foreground line-through">{formatPrice(product.originalPrice)}</p>
                        )}
                      </div>
                    </div>

                    <StarRating
                      rating={product.rating || 0}
                      count={product._count.reviews}
                      showCount
                      className="mb-4"
                    />

                    {product.shortDesc && (
                      <p className="text-sm text-muted-foreground mb-4">{product.shortDesc}</p>
                    )}

                    {/* Scores */}
                    {product.performanceScore && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                        {[
                          { label: "Performance", score: product.performanceScore },
                          { label: "Value", score: product.valueScore },
                          { label: "Build", score: product.buildScore },
                          { label: "Features", score: product.featureScore },
                        ].filter((s) => s.score).map(({ label, score }) => (
                          <div key={label} className="text-center p-3 rounded-xl bg-muted">
                            <div
                              className="text-xl font-bold"
                              style={{ color: score! >= 90 ? "#10b981" : score! >= 75 ? "#f59e0b" : "#ef4444" }}
                            >
                              {score}
                            </div>
                            <div className="text-xs text-muted-foreground">{label}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Pros & Cons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      {parseArr(product.prosJson as any).length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-emerald-600 mb-2 flex items-center gap-1">
                            <CheckCircle2 className="h-4 w-4" /> Pros
                          </p>
                          <ul className="space-y-1.5">
                            {parseArr(product.prosJson as any).map((pro) => (
                              <li key={pro} className="text-sm flex items-start gap-2">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" />
                                {pro}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {parseArr(product.consJson as any).length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-red-500 mb-2 flex items-center gap-1">
                            <XCircle className="h-4 w-4" /> Cons
                          </p>
                          <ul className="space-y-1.5">
                            {parseArr(product.consJson as any).map((con) => (
                              <li key={con} className="text-sm flex items-start gap-2">
                                <XCircle className="h-3.5 w-3.5 text-red-400 mt-0.5 shrink-0" />
                                {con}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {product.affiliateLinks?.[0] && (
                      <AffiliateButton link={product.affiliateLinks[0]} />
                    )}
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Article content */}
        {article.content && (
          <section className="mb-12 prose-bestpick" dangerouslySetInnerHTML={{ __html: article.content }} />
        )}

        {/* FAQ */}
        {article.faqs.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
            <FaqAccordion faqs={article.faqs} />
          </section>
        )}
      </div>
    </>
  );
}
