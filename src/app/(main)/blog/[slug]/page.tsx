import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/Badge";
import { ChevronRight, Clock, ArrowLeft } from "lucide-react";
import { getReadingTime } from "@/lib/utils";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await db.blogPost.findUnique({ where: { slug } });
  if (!post) return {};
  return buildMetadata({
    title: post.metaTitle || post.title,
    description: post.metaDesc || post.excerpt || undefined,
    image: post.image || undefined,
    path: `/blog/${slug}`,
    type: "article",
  });
}

export const revalidate = 3600;

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await db.blogPost.findUnique({
    where: { slug, published: true },
    include: { category: true, tags: true },
  });

  if (!post) notFound();

  const readTime = post.readingTime || getReadingTime(post.content);

  return (
    <div className="container-max section-padding py-8 max-w-4xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/blog" className="hover:text-foreground">Blog</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium line-clamp-1">{post.title}</span>
      </nav>

      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2 mb-4">
          {post.category && <Badge variant="info">{post.category.name}</Badge>}
          {post.tags.map((tag) => (
            <Badge key={tag.id} variant="outline" style={{ color: tag.color }}>{tag.name}</Badge>
          ))}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold mb-4">{post.title}</h1>
        {post.excerpt && (
          <p className="text-lg text-muted-foreground">{post.excerpt}</p>
        )}
        <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {readTime} min read
          </span>
          {post.publishedAt && (
            <span>{new Date(post.publishedAt).toLocaleDateString("en-US", { dateStyle: "long" })}</span>
          )}
        </div>
      </div>

      {post.image && (
        <div className="relative aspect-video rounded-2xl overflow-hidden mb-10 bg-muted">
          <Image
            src={post.image}
            alt={post.title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
          />
        </div>
      )}

      {/* Content */}
      <div
        className="prose-bestpick"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {/* Back link */}
      <div className="mt-12 pt-8 border-t border-border">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Blog
        </Link>
      </div>
    </div>
  );
}
