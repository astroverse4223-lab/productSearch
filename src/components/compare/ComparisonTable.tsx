"use client";

import Link from "next/link";
import Image from "next/image";
import { StarRating } from "@/components/ui/StarRating";
import { Badge } from "@/components/ui/Badge";
import { formatPrice, parseArr, parseObj } from "@/lib/utils";
import { CheckCircle2, XCircle } from "lucide-react";
import type { ProductWithAll } from "@/types";

interface Props {
  products: ProductWithAll[];
}

export function ComparisonTable({ products }: Props) {
  if (!products.length) return null;

  const hasSpecs = products.some((p) => p.specs);
  const specKeys = hasSpecs
    ? Array.from(
        new Set(products.flatMap((p) => Object.keys(parseObj(p.specs as any) || {})))
      )
    : [];

  return (
    <div className="overflow-x-auto rounded-2xl border border-border shadow-sm">
      <table className="comparison-table min-w-[640px]">
        <thead>
          <tr>
            <th className="w-40 bg-muted/50">Feature</th>
            {products.map((p) => (
              <th key={p.id} className="text-center bg-muted/50">
                <Link href={`/products/${p.slug}`} className="hover:text-brand-500 transition-colors">
                  <div className="flex flex-col items-center gap-2 py-2">
                    {parseArr(p.images as any)[0] && (
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-background">
                        <Image src={parseArr(p.images as any)[0]} alt={p.name} fill className="object-cover" sizes="64px" />
                      </div>
                    )}
                    <span className="text-sm font-semibold line-clamp-2">{p.name}</span>
                    {p.editorChoice && (
                      <Badge variant="editor" className="text-xs">Editor's Choice</Badge>
                    )}
                    {p.valuePick && (
                      <Badge variant="value" className="text-xs">Value Pick</Badge>
                    )}
                  </div>
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* Price */}
          <tr>
            <td className="font-medium">Price</td>
            {products.map((p) => (
              <td key={p.id} className="text-center">
                {p.price ? (
                  <div>
                    <span className="font-bold text-brand-500">{formatPrice(p.price)}</span>
                    {p.originalPrice && p.originalPrice > p.price && (
                      <span className="block text-xs text-muted-foreground line-through">
                        {formatPrice(p.originalPrice)}
                      </span>
                    )}
                  </div>
                ) : "—"}
              </td>
            ))}
          </tr>

          {/* Rating */}
          <tr>
            <td className="font-medium">Rating</td>
            {products.map((p) => (
              <td key={p.id} className="text-center">
                <StarRating rating={p.rating || 0} count={p.reviewCount} showCount size="sm" className="justify-center" />
              </td>
            ))}
          </tr>

          {/* Scores */}
          {["performanceScore", "valueScore", "buildScore", "featureScore"].map((scoreKey) => {
            const label = scoreKey.replace("Score", "").replace(/([A-Z])/g, " $1").trim();
            const hasScore = products.some((p) => (p as any)[scoreKey]);
            if (!hasScore) return null;
            return (
              <tr key={scoreKey}>
                <td className="font-medium capitalize">{label}</td>
                {products.map((p) => {
                  const score = (p as any)[scoreKey] as number | null;
                  return (
                    <td key={p.id} className="text-center">
                      {score ? (
                        <span
                          className="font-bold"
                          style={{ color: score >= 90 ? "#10b981" : score >= 75 ? "#f59e0b" : "#ef4444" }}
                        >
                          {score}/100
                        </span>
                      ) : "—"}
                    </td>
                  );
                })}
              </tr>
            );
          })}

          {/* Specs */}
          {specKeys.map((key) => (
            <tr key={key}>
              <td className="font-medium capitalize">{key.replace(/([A-Z])/g, " $1")}</td>
              {products.map((p) => {
                const specs = parseObj(p.specs as any);
                return (
                  <td key={p.id} className="text-center text-sm">
                    {specs?.[key] || "—"}
                  </td>
                );
              })}
            </tr>
          ))}

          {/* Editor's choice */}
          <tr>
            <td className="font-medium">Editor's Choice</td>
            {products.map((p) => (
              <td key={p.id} className="text-center">
                {p.editorChoice ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 mx-auto" />
                ) : (
                  <XCircle className="h-5 w-5 text-muted-foreground/40 mx-auto" />
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
