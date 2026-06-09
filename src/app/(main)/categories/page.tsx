import Link from "next/link";
import { db } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { Card, CardContent } from "@/components/ui/Card";
import { Zap, Home, Activity, Compass, ChefHat, Gamepad2, Briefcase, Wifi } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "All Product Categories",
  description: "Browse all product categories. Find expert reviews and comparisons for electronics, kitchen appliances, gaming gear, and more.",
  path: "/categories",
});

export const revalidate = 3600;

const iconMap: Record<string, React.ElementType> = {
  Zap, Home, Activity, Compass, ChefHat, Gamepad2, Briefcase, Wifi,
};

export default async function CategoriesPage() {
  const categories = await db.category.findMany({
    include: { _count: { select: { products: true, articles: true } } },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div className="container-max section-padding py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold mb-4">All Categories</h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto">
          Browse expert reviews and comparisons across every product category.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {categories.map((cat) => {
          const Icon = iconMap[cat.icon || "Zap"] || Zap;
          return (
            <Link key={cat.id} href={`/categories/${cat.slug}`}>
              <Card className="group card-hover text-center">
                <CardContent className="p-8 flex flex-col items-center gap-4">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ backgroundColor: `${cat.color}20`, color: cat.color || "#0ea5e9" }}
                  >
                    <Icon className="h-8 w-8" />
                  </div>
                  <div>
                    <h2 className="font-bold text-base group-hover:text-brand-500 transition-colors">
                      {cat.name}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      {cat._count.products} products · {cat._count.articles} guides
                    </p>
                  </div>
                  {cat.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{cat.description}</p>
                  )}
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
