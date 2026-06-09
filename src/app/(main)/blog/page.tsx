import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { getReadingTime } from "@/lib/utils";
import { Clock, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Blog - Expert Product Tips & Buying Guides",
  description: "Expert buying guides, product news, and tips from the BestPickPro team.",
  path: "/blog",
});

export const revalidate = 3600;

export default async function BlogPage() {
  const posts = await db.blogPost.findMany({
    where: { published: true },
    include: { category: true, tags: true },
    orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
  });

  if (!posts.length) {
    return (
      <div className="container-max section-padding py-20 text-center">
        <h1 className="text-4xl font-bold mb-4">Blog</h1>
        <p className="text-muted-foreground">No posts published yet. Check back soon!</p>
      </div>
    );
  }

  const [featured, ...rest] = posts;

  return (
    <div className="container-max section-padding py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-extrabold mb-3">Blog</h1>
        <p className="text-lg text-muted-foreground">
          Expert buying guides, product news, and tips from our editorial team.
        </p>
      </div>

      {/* Featured post */}
      <Link href={`/blog/${featured.slug}`} className="block mb-12 group">
        <Card className="overflow-hidden card-hover">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="relative h-64 lg:h-full min-h-[300px] bg-muted overflow-hidden">
              {featured.image ? (
                <Image
                  src={featured.image}
                  alt={featured.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-500/10 to-purple-500/10">
                  <span className="text-6xl">📝</span>
                </div>
              )}
            </div>
            <CardContent className="p-8 flex flex-col justify-center">
              {featured.category && (
                <Badge variant="info" className="w-fit mb-4">{featured.category.name}</Badge>
              )}
              <h2 className="text-2xl font-bold mb-3 group-hover:text-brand-500 transition-colors">
                {featured.title}
              </h2>
              {featured.excerpt && (
                <p className="text-muted-foreground mb-4 line-clamp-3">{featured.excerpt}</p>
              )}
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                {(featured.readingTime || featured.content) && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {featured.readingTime || getReadingTime(featured.content)} min read
                  </span>
                )}
                {featured.publishedAt && (
                  <span>{new Date(featured.publishedAt).toLocaleDateString("en-US", { dateStyle: "medium" })}</span>
                )}
              </div>
              <span className="mt-4 text-sm font-medium text-brand-500 flex items-center gap-1">
                Read article <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </CardContent>
          </div>
        </Card>
      </Link>

      {/* Rest of posts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {rest.map((post) => (
          <Link key={post.id} href={`/blog/${post.slug}`}>
            <Card className="group card-hover overflow-hidden h-full flex flex-col">
              <div className="relative h-48 bg-muted overflow-hidden">
                {post.image ? (
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-500/10 to-purple-500/10">
                    <span className="text-3xl">📝</span>
                  </div>
                )}
              </div>
              <CardContent className="p-5 flex flex-col flex-1">
                {post.category && (
                  <Badge variant="outline" className="w-fit text-xs mb-2">{post.category.name}</Badge>
                )}
                <h2 className="font-bold text-sm line-clamp-2 group-hover:text-brand-500 transition-colors mb-2">
                  {post.title}
                </h2>
                {post.excerpt && (
                  <p className="text-xs text-muted-foreground line-clamp-2">{post.excerpt}</p>
                )}
                <div className="mt-auto pt-3 flex items-center gap-3 text-xs text-muted-foreground">
                  {post.readingTime && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {post.readingTime} min
                    </span>
                  )}
                  {post.publishedAt && (
                    <span>{new Date(post.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
