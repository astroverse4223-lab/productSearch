import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedComparisons } from "@/components/home/FeaturedComparisons";
import { TrendingProducts } from "@/components/home/TrendingProducts";
import { CategoriesGrid } from "@/components/home/CategoriesGrid";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import { TrustSignals } from "@/components/home/TrustSignals";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { db } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({});
export const revalidate = 3600;

async function getData() {
  const [categories, articles, products] = await Promise.all([
    db.category.findMany({
      where: { featured: true },
      include: { _count: { select: { products: true } } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      take: 8,
    }),
    db.comparisonArticle.findMany({
      where: { published: true, featured: true },
      include: { category: true, _count: { select: { products: true } } },
      orderBy: { publishedAt: "desc" },
      take: 6,
    }),
    db.product.findMany({
      where: { publishedAt: { not: null }, trending: true },
      include: { category: true, affiliateLinks: { where: { active: true }, take: 1 } },
      orderBy: { rating: "desc" },
      take: 8,
    }),
  ]);
  return { categories, articles, products };
}

export default async function HomePage() {
  const { categories, articles, products } = await getData();
  return (
    <>
      <Header />
      <main className="pt-16">
        <HeroSection />
        <TrustSignals />
        <CategoriesGrid categories={categories} />
        <FeaturedComparisons articles={articles} />
        <TrendingProducts products={products} />
        <TestimonialsSection />
        <NewsletterSection />
      </main>
      <Footer />
    </>
  );
}
