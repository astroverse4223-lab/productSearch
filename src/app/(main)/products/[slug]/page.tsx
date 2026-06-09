import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { buildMetadata, buildProductSchema, buildBreadcrumbSchema } from "@/lib/seo";
import { SITE_URL, formatPrice, getDiscountPercent, parseArr, parseObj } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { StarRating } from "@/components/ui/StarRating";
import { AffiliateButton } from "@/components/products/AffiliateButton";
import { ChevronRight, CheckCircle2, XCircle, Trophy, Gem, Tag } from "lucide-react";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await db.product.findUnique({ where: { slug }, include: { category: true } });
  if (!product) return {};
  return buildMetadata({
    title: product.metaTitle || `${product.name} Review`,
    description: product.metaDesc || product.shortDesc || undefined,
    image: parseArr(product.images as any)[0],
    path: `/products/${slug}`,
    type: "product",
    keywords: [product.name, product.brand || "", product.category.name].filter(Boolean),
  });
}

export const revalidate = 3600;

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug, publishedAt: { not: null } },
    include: {
      category: true,
      affiliateLinks: { where: { active: true } },
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { user: { select: { name: true, image: true } } },
      },
      _count: { select: { reviews: true } },
    },
  });

  if (!product) notFound();

  const breadcrumbs = [
    { name: "Home", url: SITE_URL },
    { name: product.category.name, url: `${SITE_URL}/categories/${product.category.slug}` },
    { name: product.name, url: `${SITE_URL}/products/${slug}` },
  ];

  const discount = getDiscountPercent(product.price || 0, product.originalPrice || 0);
  const specs = parseObj(product.specs as any);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildProductSchema({
            name: product.name,
            description: product.description,
            image: parseArr(product.images as any)[0],
            price: product.price,
            currency: product.currency,
            rating: product.rating,
            reviewCount: product.reviewCount,
            brand: product.brand,
            availability: product.availability,
            url: `${SITE_URL}/products/${slug}`,
          })),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbSchema(breadcrumbs)) }}
      />

      <div className="container-max section-padding py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-8 flex-wrap">
          {breadcrumbs.map((crumb, i) => (
            <span key={crumb.url} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
              {i < breadcrumbs.length - 1 ? (
                <Link href={crumb.url.replace(SITE_URL, "")} className="hover:text-foreground transition-colors">
                  {crumb.name}
                </Link>
              ) : (
                <span className="text-foreground font-medium">{crumb.name}</span>
              )}
            </span>
          ))}
        </nav>

        {/* Main product grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Image gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted">
              {parseArr(product.images as any)[0] ? (
                <Image
                  src={parseArr(product.images as any)[0]}
                  alt={product.name}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl">📦</div>
              )}
              {discount > 0 && (
                <Badge className="absolute top-4 right-4 text-sm bg-red-500 text-white border-0">
                  -{discount}%
                </Badge>
              )}
            </div>
            {parseArr(product.images as any).length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {parseArr(product.images as any).slice(0, 4).map((img, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-muted border-2 border-transparent hover:border-brand-500 transition-colors cursor-pointer">
                    <Image src={img} alt={`${product.name} ${i + 1}`} fill className="object-cover" sizes="100px" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              {product.editorChoice && <Badge variant="editor"><Trophy className="h-3 w-3" /> Editor's Choice</Badge>}
              {product.valuePick && <Badge variant="value"><Gem className="h-3 w-3" /> Value Pick</Badge>}
              {product.trending && <Badge variant="trending">🔥 Trending</Badge>}
              <Badge variant="outline">{product.category.name}</Badge>
            </div>

            <h1 className="text-3xl font-extrabold mb-2">{product.name}</h1>
            {product.brand && (
              <p className="text-muted-foreground mb-3">
                Brand: <span className="text-foreground font-medium">{product.brand}</span>
                {product.model && <span className="ml-2 text-sm">Model: {product.model}</span>}
              </p>
            )}

            <StarRating
              rating={product.rating || 0}
              count={product.reviewCount || product._count.reviews}
              showCount
              size="md"
              className="mb-6"
            />

            {/* Score bars */}
            {product.performanceScore && (
              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  { label: "Performance", score: product.performanceScore },
                  { label: "Value", score: product.valueScore },
                  { label: "Build Quality", score: product.buildScore },
                  { label: "Features", score: product.featureScore },
                ].filter((s) => s.score).map(({ label, score }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-semibold">{score}/100</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${score}%`,
                          backgroundColor: score! >= 90 ? "#10b981" : score! >= 75 ? "#f59e0b" : "#ef4444",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              {product.price ? (
                <>
                  <span className="text-4xl font-extrabold">{formatPrice(product.price)}</span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-xl text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>
                  )}
                  {discount > 0 && (
                    <Badge className="bg-red-100 text-red-700 border-red-200">Save {discount}%</Badge>
                  )}
                </>
              ) : (
                <span className="text-muted-foreground">Price not available</span>
              )}
            </div>

            {/* Affiliate buttons */}
            {product.affiliateLinks.length > 0 && (
              <div className="space-y-3 mb-6">
                {product.affiliateLinks.map((link) => (
                  <AffiliateButton key={link.id} link={link} size="lg" className="w-full" />
                ))}
              </div>
            )}

            {/* Short description */}
            {product.shortDesc && (
              <p className="text-sm text-muted-foreground mb-6">{product.shortDesc}</p>
            )}

            {/* Quick pros/cons */}
            {(parseArr(product.prosJson as any).length > 0 || parseArr(product.consJson as any).length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-muted/50 border border-border">
                {parseArr(product.prosJson as any).length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-emerald-600 mb-2">Pros</p>
                    <ul className="space-y-1.5">
                      {parseArr(product.prosJson as any).slice(0, 4).map((pro) => (
                        <li key={pro} className="text-xs flex items-start gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" />
                          {pro}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {parseArr(product.consJson as any).length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-red-500 mb-2">Cons</p>
                    <ul className="space-y-1.5">
                      {parseArr(product.consJson as any).slice(0, 4).map((con) => (
                        <li key={con} className="text-xs flex items-start gap-1.5">
                          <XCircle className="h-3.5 w-3.5 text-red-400 mt-0.5 shrink-0" />
                          {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Full description */}
        {product.description && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-4">About this product</h2>
            <p className="text-muted-foreground leading-relaxed">{product.description}</p>
          </section>
        )}

        {/* Specifications */}
        {specs && Object.keys(specs).length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-4">Specifications</h2>
            <Card>
              <CardContent className="p-0">
                <table className="comparison-table">
                  <tbody>
                    {Object.entries(specs).map(([key, val]) => (
                      <tr key={key}>
                        <td className="w-1/3 font-medium capitalize">{key.replace(/([A-Z])/g, " $1")}</td>
                        <td>{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Reviews */}
        {product.reviews.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6">
              Customer Reviews ({product._count.reviews})
            </h2>
            <div className="space-y-4">
              {product.reviews.map((review) => (
                <Card key={review.id}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white text-xs font-bold">
                          {review.user?.name?.[0]?.toUpperCase() || "A"}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{review.user?.name || "Anonymous"}</p>
                          {review.verified && (
                            <span className="text-xs text-emerald-600 flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" /> Verified Purchase
                            </span>
                          )}
                        </div>
                      </div>
                      <StarRating rating={review.rating} size="sm" />
                    </div>
                    {review.title && <p className="font-semibold text-sm mb-1">{review.title}</p>}
                    <p className="text-sm text-muted-foreground">{review.body}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(review.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Affiliate disclosure */}
        <div className="p-4 rounded-xl bg-muted/50 border border-border text-xs text-muted-foreground flex items-start gap-2">
          <Tag className="h-4 w-4 shrink-0 mt-0.5" />
          <p>
            <strong>Affiliate Disclosure:</strong> BestPickPro may earn a commission when you click through and purchase products using our affiliate links. This does not affect our editorial independence or the price you pay.{" "}
            <Link href="/affiliate-disclosure" className="text-brand-500 hover:underline">Learn more</Link>
          </p>
        </div>
      </div>
    </>
  );
}
