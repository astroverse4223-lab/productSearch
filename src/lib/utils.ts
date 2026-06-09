import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return `${str.slice(0, length)}...`;
}

export function getDiscountPercent(price: number, originalPrice: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getStarArray(rating: number): number[] {
  return Array.from({ length: 5 }, (_, i) => {
    if (i < Math.floor(rating)) return 1;
    if (i < rating) return 0.5;
    return 0;
  });
}

export function absoluteUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://bestpickpro.com";
  return `${base}${path}`;
}

export function getReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.ceil(words / 200);
}

export function generateAffiliateUrl(
  baseUrl: string,
  tag: string,
  network: "amazon" | "custom" = "amazon"
): string {
  if (network === "amazon") {
    const url = new URL(baseUrl);
    url.searchParams.set("tag", tag);
    return url.toString();
  }
  return baseUrl;
}

export function parseUserAgent(ua: string) {
  const mobile = /mobile|android|iphone|ipad/i.test(ua);
  const tablet = /ipad|tablet/i.test(ua);
  return {
    type: tablet ? "tablet" : mobile ? "mobile" : "desktop",
    raw: ua,
  };
}

/** Parse SQLite JSON-string arrays or passthrough real arrays */
export function parseArr(val: string | string[] | null | undefined): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  try { return JSON.parse(val as string); } catch { return []; }
}

/** Parse SQLite JSON-string objects or passthrough real objects */
export function parseObj(val: string | Record<string, unknown> | null | undefined): Record<string, string> | null {
  if (!val) return null;
  if (typeof val === "object") return val as Record<string, string>;
  try { return JSON.parse(val as string); } catch { return null; }
}

export const SITE_NAME = "BestPickPro";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bestpickpro.com";
export const SITE_TAGLINE = "Expert reviews. Honest comparisons. Smart choices.";
export const AMAZON_TAG = process.env.AMAZON_ASSOCIATE_TAG || "bestpickpro-20";
