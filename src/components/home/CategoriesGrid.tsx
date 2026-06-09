"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Zap, Home, Activity, Compass, ChefHat, Gamepad2, Briefcase, Wifi, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CategoryWithCount } from "@/types";

const iconMap: Record<string, React.ElementType> = {
  Zap, Home, Activity, Compass, ChefHat, Gamepad2, Briefcase, Wifi,
};

interface Props {
  categories: CategoryWithCount[];
}

export function CategoriesGrid({ categories }: Props) {
  return (
    <section className="py-20 section-padding">
      <div className="container-max">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-brand-500 text-sm font-semibold uppercase tracking-wider mb-2">
              Browse by Category
            </p>
            <h2 className="text-3xl font-bold">Popular Categories</h2>
          </div>
          <Link
            href="/categories"
            className="hidden sm:flex items-center gap-1 text-sm font-medium text-brand-500 hover:text-brand-600 transition-colors"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat, i) => {
            const Icon = iconMap[cat.icon || "Zap"] || Zap;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href={`/categories/${cat.slug}`}
                  className="group flex flex-col items-center gap-3 p-6 rounded-2xl border border-border bg-card card-hover text-center"
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ backgroundColor: `${cat.color}20`, color: cat.color || "#0ea5e9" }}
                  >
                    <Icon className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm group-hover:text-brand-500 transition-colors">
                      {cat.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {cat._count.products} products
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="text-center mt-6 sm:hidden">
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-sm font-medium text-brand-500 hover:text-brand-600 transition-colors"
          >
            View all categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
