import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/utils";

export async function GET() {
  const [products, articles, categories, blogPosts] = await Promise.all([
    db.product.findMany({ where: { publishedAt: { not: null } }, select: { slug: true, updatedAt: true } }),
    db.comparisonArticle.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.category.findMany({ select: { slug: true, updatedAt: true } }),
    db.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
  ]);

  const urls = [
    `<url><loc>${SITE_URL}</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`,
    `<url><loc>${SITE_URL}/compare</loc><changefreq>daily</changefreq><priority>0.9</priority></url>`,
    `<url><loc>${SITE_URL}/blog</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`,
    ...categories.map(
      (c) => `<url><loc>${SITE_URL}/categories/${c.slug}</loc><changefreq>weekly</changefreq><priority>0.8</priority><lastmod>${c.updatedAt.toISOString()}</lastmod></url>`
    ),
    ...articles.map(
      (a) => `<url><loc>${SITE_URL}/compare/${a.slug}</loc><changefreq>weekly</changefreq><priority>0.9</priority><lastmod>${a.updatedAt.toISOString()}</lastmod></url>`
    ),
    ...products.map(
      (p) => `<url><loc>${SITE_URL}/products/${p.slug}</loc><changefreq>weekly</changefreq><priority>0.7</priority><lastmod>${p.updatedAt.toISOString()}</lastmod></url>`
    ),
    ...blogPosts.map(
      (b) => `<url><loc>${SITE_URL}/blog/${b.slug}</loc><changefreq>monthly</changefreq><priority>0.6</priority><lastmod>${b.updatedAt.toISOString()}</lastmod></url>`
    ),
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  return new NextResponse(sitemap, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
