"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { StarRating } from "@/components/ui/StarRating";
import { formatPrice, parseArr } from "@/lib/utils";
import type { ProductWithCategory } from "@/types";

interface Props {
  products: ProductWithCategory[];
}

export function TrendingProducts({ products }: Props) {
  if (!products.length) return null;

  return (
    <section className="py-20 section-padding">
      <div className="container-max">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-brand-500 text-sm font-semibold uppercase tracking-wider mb-2 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Trending Now
            </p>
            <h2 className="text-3xl font-bold">Hot Products This Week</h2>
          </div>
          <Link
            href="/products"
            className="hidden sm:flex items-center gap-1 text-sm font-medium text-brand-500 hover:text-brand-600 transition-colors"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product }: { product: ProductWithCategory }) {
  const primaryLink = product.affiliateLinks?.[0];

  const handleAffiliatClick = async (e: React.MouseEvent) => {
    if (!primaryLink) return;
    e.preventDefault();
    try {
      const res = await fetch("/api/affiliate/click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ linkId: primaryLink.id }),
      });
      const data = await res.json();
      window.open(data.url, "_blank", "noopener noreferrer");
    } catch {
      if (primaryLink?.url) window.open(primaryLink.url, "_blank", "noopener noreferrer");
    }
  };

  return (
    <Card className="group overflow-hidden card-hover flex flex-col h-full">
      <Link href={`/products/${product.slug}`} className="relative block overflow-hidden bg-muted h-48">
        {parseArr(product.images as any)[0] ? (
          <Image
            src={parseArr(product.images as any)[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted/50">
            <span className="text-4xl">📦</span>
          </div>
        )}
        {product.editorChoice && (
          <Badge variant="editor" className="absolute top-2 left-2 text-xs">
            ⭐ Editor's Choice
          </Badge>
        )}
        {product.valuePick && (
          <Badge variant="value" className="absolute top-2 left-2 text-xs">
            💎 Value Pick
          </Badge>
        )}
        {product.trending && (
          <Badge variant="trending" className="absolute top-2 right-2 text-xs">
            🔥 Hot
          </Badge>
        )}
      </Link>

      <CardContent className="p-4 flex flex-col flex-1">
        <p className="text-xs text-brand-500 font-medium mb-1">{product.category?.name}</p>
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-semibold text-sm leading-snug line-clamp-2 hover:text-brand-500 transition-colors mb-2">
            {product.name}
          </h3>
        </Link>

        <StarRating
          rating={product.rating || 0}
          count={product.reviewCount}
          showCount
          size="sm"
          className="mb-3"
        />

        <div className="mt-auto">
          {product.price && (
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-lg font-bold">{formatPrice(product.price)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
          )}

          {primaryLink ? (
            <Button
              size="sm"
              variant="amazon"
              className="w-full"
              onClick={handleAffiliatClick}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Check Price
            </Button>
          ) : (
            <Button asChild size="sm" variant="outline" className="w-full">
              <Link href={`/products/${product.slug}`}>View Details</Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
