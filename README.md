# BestPickPro — Affiliate Marketing Website

> Expert reviews. Honest comparisons. Smart choices.

A full-stack, production-ready affiliate marketing website built with Next.js 15, TypeScript, Tailwind CSS, Prisma, and PostgreSQL.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui primitives |
| Database | PostgreSQL via Prisma ORM |
| Auth | NextAuth v5 (Google, GitHub, Credentials) |
| Payments | Stripe (future premium features) |
| Deployment | Vercel |
| Images | Next.js Image + AWS S3 (optional) |
| Analytics | Vercel Analytics + custom click tracking |

---

## Quick Start

### 1. Prerequisites
- Node.js 20+
- PostgreSQL database (local or [Neon](https://neon.tech), [Supabase](https://supabase.com), [PlanetScale](https://planetscale.com))

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
```bash
cp .env.example .env.local
# Edit .env.local with your values
```

### 4. IMPORTANT — Fix route conflict
**Before running the build**, delete the placeholder page file:
```bash
# Windows
del src\app\(main)\page.tsx

# Mac/Linux
rm src/app/(main)/page.tsx
```
> The homepage is served by `src/app/page.tsx`. The `(main)/page.tsx` file is a placeholder that must be removed to avoid a Next.js route conflict at `/`.

### 5. Set up the database
```bash
npm run db:push      # Push schema to database
npm run db:seed      # Seed with sample content
```

### 6. Run in development
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
src/
├── app/
│   ├── (admin)/admin/          # Admin dashboard (protected)
│   │   ├── page.tsx            # Dashboard overview
│   │   ├── products/           # Product management
│   │   ├── articles/           # Comparison article management
│   │   ├── affiliate/          # Affiliate link management
│   │   ├── analytics/          # Click & revenue analytics
│   │   └── users/              # User management
│   ├── (auth)/                 # Auth pages (no header/footer)
│   │   └── login/
│   ├── (main)/                 # Public pages (with header/footer)
│   │   ├── compare/[slug]/     # Comparison article pages
│   │   ├── products/[slug]/    # Individual product pages
│   │   ├── categories/[slug]/  # Category pages
│   │   ├── blog/[slug]/        # Blog posts
│   │   └── search/             # Search results
│   ├── api/                    # API routes
│   │   ├── auth/               # NextAuth handlers
│   │   ├── products/           # Products CRUD
│   │   ├── articles/           # Articles CRUD
│   │   ├── search/             # Full-text search
│   │   ├── newsletter/         # Email subscription
│   │   ├── affiliate/click/    # Click tracking
│   │   └── sitemap/            # Dynamic XML sitemap
│   ├── page.tsx                # Homepage (/)
│   ├── layout.tsx              # Root layout
│   └── robots.ts               # robots.txt
├── components/
│   ├── home/                   # Homepage sections
│   ├── layout/                 # Header, Footer
│   ├── search/                 # Search bar with instant results
│   ├── compare/                # Comparison table, FAQ accordion
│   ├── products/               # Affiliate button, product cards
│   ├── admin/                  # Admin sidebar, header
│   ├── ui/                     # Base UI components
│   └── providers/              # Theme & auth providers
├── lib/
│   ├── auth.ts                 # NextAuth configuration
│   ├── db.ts                   # Prisma client singleton
│   ├── seo.ts                  # SEO helpers & JSON-LD builders
│   ├── email.ts                # Nodemailer email helpers
│   └── utils.ts                # Utility functions
├── hooks/
│   ├── useDebounce.ts
│   └── useToast.ts
└── types/
    └── index.ts                # TypeScript type definitions
```

---

## Database Models

- **User** — Authentication, roles (USER, EDITOR, ADMIN, SUPER_ADMIN)
- **Category** — Hierarchical categories with icons and colors
- **Product** — Full product data with specs, pros/cons, score breakdowns
- **Review** — User reviews with rating aggregation
- **ComparisonArticle** — Comparison guides with ranked products and FAQs
- **AffiliateLink** — Multi-network affiliate links per product
- **AffiliateClick** — Click tracking with IP, UA, referer data
- **BlogPost** — CMS blog posts with rich content
- **Tag** — Shared tags for articles and blog posts
- **NewsletterSubscriber** — Email list with double opt-in
- **Bookmark** — User saved products
- **PageView** — Basic page analytics
- **SiteConfig** — Key-value site configuration

---

## Admin Access

After seeding, log in at `/login` with:
- **Email:** `admin@bestpickpro.com`
- **Password:** `Admin@123!`

Admin dashboard at `/admin`

---

## Environment Variables

See `.env.example` for all required variables. Minimum required for local development:

```bash
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="any-32-char-random-string"
```

---

## Deployment to Vercel

1. Push to GitHub
2. Import project in Vercel
3. Set environment variables (copy from `.env.example`)
4. Set `DATABASE_URL` to a production PostgreSQL URL (Neon recommended)
5. Deploy

The `vercel.json` includes:
- Build command with Prisma generate
- Static asset caching headers
- Daily sitemap regeneration cron

---

## SEO Features

- Dynamic XML sitemap at `/sitemap.xml`
- `robots.ts` with proper crawl directives
- Open Graph + Twitter Card meta tags on all pages
- JSON-LD structured data:
  - `WebSite` schema on homepage
  - `Product` schema on product pages
  - `Review` schema on comparison pages
  - `BreadcrumbList` schema on all inner pages
  - `FAQPage` schema on comparison pages with FAQs
- Canonical URLs
- `revalidate = 3600` for ISR (hourly fresh content)

---

## Affiliate System

1. Products have multiple `AffiliateLink` entries (Amazon, ShareASale, etc.)
2. `AffiliateButton` component calls `/api/affiliate/click` before redirecting
3. Click data stored with IP, user agent, referer, timestamp
4. Analytics dashboard shows clicks, revenue, conversion rates per link

### Adding Amazon affiliate links
Set `AMAZON_ASSOCIATE_TAG` in `.env.local`, then product affiliate links use:
```
https://www.amazon.com/dp/ASIN?tag=your-tag-20
```

---

## Monetization Channels

1. **Affiliate commissions** — Primary revenue via Amazon + other networks
2. **Display ads** — Add Google AdSense or Mediavine ad slots in layout components
3. **Sponsored placements** — Mark products as `featured` via admin
4. **Newsletter** — Build email list for product launches and exclusive deals
5. **Premium membership** — Stripe integration ready for paywalled content

---

## Lighthouse Performance Targets

| Metric | Target |
|--------|--------|
| Performance | 95+ |
| Accessibility | 95+ |
| Best Practices | 100 |
| SEO | 100 |

Optimizations included:
- `sharp` image optimization
- Next.js `Image` with `avif`/`webp` formats
- ISR with `revalidate = 3600`
- Bundle optimization with `optimizePackageImports`
- Security headers in `next.config.ts`
- `compress: true`, `poweredByHeader: false`
