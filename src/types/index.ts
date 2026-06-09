import type {
  User,
  Product,
  Category,
  Review,
  ComparisonArticle,
  AffiliateLink,
  BlogPost,
  Tag,
  ComparisonFaq,
} from "@prisma/client";

// Helper to parse JSON string arrays stored in SQLite
export function parseJsonArray(val: string | null | undefined): string[] {
  if (!val) return [];
  try { return JSON.parse(val); } catch { return []; }
}

export function parseJsonObject(val: string | null | undefined): Record<string, string> | null {
  if (!val) return null;
  try { return JSON.parse(val); } catch { return null; }
}

export type { User, Product, Category, Review, ComparisonArticle, AffiliateLink, BlogPost, Tag };

export type ProductWithCategory = Product & {
  category: Category;
  affiliateLinks?: AffiliateLink[];
  _count?: { reviews: number };
};

export type ProductWithAll = Product & {
  category: Category;
  affiliateLinks: AffiliateLink[];
  reviews: Review[];
  _count: { reviews: number };
};

export type CategoryWithCount = Category & {
  _count: { products: number; articles: number };
};

export type ArticleWithProducts = ComparisonArticle & {
  category?: Category | null;
  products: Array<{
    rank?: number | null;
    sortOrder: number;
    notes?: string | null;
    product: ProductWithAll;
  }>;
  faqs: ComparisonFaq[];
  tags: Tag[];
};

export type BlogPostWithCategory = BlogPost & {
  category?: Category | null;
  tags: Tag[];
};

export type SearchResult = {
  products: ProductWithCategory[];
  articles: ComparisonArticle[];
  categories: Category[];
  total: number;
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type AffiliateStats = {
  clicks: number;
  conversions: number;
  revenue: number;
  conversionRate: number;
};

export type DashboardStats = {
  totalProducts: number;
  totalCategories: number;
  totalArticles: number;
  totalClicks: number;
  totalRevenue: number;
  totalSubscribers: number;
  recentClicks: number;
  recentRevenue: number;
};

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: string;
    };
  }
}
