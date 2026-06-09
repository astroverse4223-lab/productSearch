"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, BarChart2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { formatNumber } from "@/lib/utils";
import type { ComparisonArticle, Category, Tag } from "@/types";

type ArticleCard = ComparisonArticle & {
  category?: Category | null;
  _count?: { products: number };
};

interface Props {
  articles: ArticleCard[];
}

export function FeaturedComparisons({ articles }: Props) {
  if (!articles.length) return null;

  const [featured, ...rest] = articles;

  return (
    <section className="py-20 section-padding bg-muted/30">
      <div className="container-max">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-brand-500 text-sm font-semibold uppercase tracking-wider mb-2">
              Expert Comparisons
            </p>
            <h2 className="text-3xl font-bold">Top Comparison Guides</h2>
          </div>
          <Link
            href="/compare"
            className="hidden sm:flex items-center gap-1 text-sm font-medium text-brand-500 hover:text-brand-600 transition-colors"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Featured large card */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <Link href={`/compare/${featured.slug}`}>
              <Card className="group overflow-hidden card-hover h-full">
                <div className="relative h-64 sm:h-80 overflow-hidden bg-muted">
                  {featured.image ? (
                    <Image
                      src={featured.image}
                      alt={featured.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 1024px) 100vw, 66vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BarChart2 className="h-16 w-16 text-muted-foreground/30" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  {featured.featured && (
                    <Badge variant="editor" className="absolute top-4 left-4">
                      ⭐ Editor's Pick
                    </Badge>
                  )}
                  {featured.category && (
                    <Badge variant="info" className="absolute top-4 right-4">
                      {featured.category.name}
                    </Badge>
                  )}
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-2 group-hover:text-brand-500 transition-colors line-clamp-2">
                    {featured.title}
                  </h3>
                  {featured.description && (
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                      {featured.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {featured._count?.products} products compared
                    </span>
                    <span className="text-sm font-medium text-brand-500 flex items-center gap-1">
                      Read comparison <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>

          {/* Right column cards */}
          <div className="flex flex-col gap-4">
            {rest.slice(0, 4).map((article, i) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={`/compare/${article.slug}`}>
                  <Card className="group overflow-hidden card-hover">
                    <div className="flex gap-4 p-4">
                      <div className="relative w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-muted">
                        {article.image ? (
                          <Image
                            src={article.image}
                            alt={article.title}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BarChart2 className="h-8 w-8 text-muted-foreground/30" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        {article.category && (
                          <p className="text-xs text-brand-500 font-medium mb-1">
                            {article.category.name}
                          </p>
                        )}
                        <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-brand-500 transition-colors">
                          {article.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1">
                          {article._count?.products} products compared
                        </p>
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
