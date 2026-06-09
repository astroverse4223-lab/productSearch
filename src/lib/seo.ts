import type { Metadata } from "next";
import { SITE_NAME, SITE_URL, SITE_TAGLINE } from "./utils";

interface SeoParams {
  title?: string;
  description?: string;
  image?: string;
  path?: string;
  noIndex?: boolean;
  keywords?: string[];
  type?: "website" | "article" | "product" | string;
}

export function buildMetadata({
  title,
  description,
  image,
  path = "/",
  noIndex = false,
  keywords = [],
  type = "website",
}: SeoParams): Metadata {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} - ${SITE_TAGLINE}`;
  const fullUrl = `${SITE_URL}${path}`;
  const ogImage = image || `${SITE_URL}/og-default.jpg`;
  const desc = description || `${SITE_NAME} - ${SITE_TAGLINE}. Expert reviews, honest comparisons, and the best affiliate deals on top products.`;

  return {
    title: fullTitle,
    description: desc,
    keywords: [SITE_NAME.toLowerCase(), "reviews", "comparisons", "best products", ...keywords],
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    robots: noIndex ? "noindex, nofollow" : "index, follow, max-image-preview:large",
    alternates: {
      canonical: fullUrl,
    },
    openGraph: {
      type: (type === "product" ? "website" : type) as "website" | "article",
      locale: "en_US",
      url: fullUrl,
      siteName: SITE_NAME,
      title: fullTitle,
      description: desc,
      images: [{ url: ogImage, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [ogImage],
      creator: "@bestpickpro",
      site: "@bestpickpro",
    },
    other: {
      "theme-color": "#0ea5e9",
    },
  };
}

export function buildProductSchema(product: {
  name: string;
  description?: string | null;
  image?: string;
  price?: number | null;
  currency?: string;
  rating?: number;
  reviewCount?: number;
  brand?: string | null;
  availability?: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.image,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    offers: product.price
      ? {
          "@type": "Offer",
          priceCurrency: product.currency || "USD",
          price: product.price.toFixed(2),
          availability: product.availability === "in_stock"
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          url: product.url,
        }
      : undefined,
    aggregateRating: product.rating && product.reviewCount
      ? {
          "@type": "AggregateRating",
          ratingValue: product.rating.toFixed(1),
          reviewCount: product.reviewCount,
          bestRating: "5",
          worstRating: "1",
        }
      : undefined,
    url: product.url,
  };
}

export function buildReviewSchema(article: {
  title: string;
  description?: string | null;
  url: string;
  image?: string | null;
  datePublished?: Date | null;
  dateModified?: Date | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Review",
    name: article.title,
    description: article.description,
    url: article.url,
    image: article.image,
    datePublished: article.datePublished?.toISOString(),
    dateModified: article.dateModified?.toISOString(),
    author: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.png`,
      },
    },
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildFaqSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_TAGLINE,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}
