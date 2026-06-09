import Link from "next/link";
import { Zap, Twitter, Youtube, Instagram, Facebook } from "lucide-react";
import { SITE_NAME } from "@/lib/utils";

const footerLinks = {
  Comparisons: [
    { label: "Best Air Fryers", href: "/compare/best-air-fryers-under-100" },
    { label: "Best Gaming Monitors", href: "/compare/best-gaming-monitors-2026" },
    { label: "Best Laptops", href: "/compare/best-budget-laptops" },
    { label: "Best Keyboards", href: "/compare/best-mechanical-keyboards" },
    { label: "View All", href: "/compare" },
  ],
  Categories: [
    { label: "Electronics", href: "/categories/electronics" },
    { label: "Kitchen", href: "/categories/kitchen" },
    { label: "Gaming", href: "/categories/gaming" },
    { label: "Fitness", href: "/categories/fitness-sports" },
    { label: "All Categories", href: "/categories" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
    { label: "Advertise", href: "/advertise" },
    { label: "Careers", href: "/careers" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Affiliate Disclosure", href: "/affiliate-disclosure" },
    { label: "Cookie Policy", href: "/cookies" },
  ],
};

const socials = [
  { icon: Twitter, href: "https://twitter.com/bestpickpro", label: "Twitter" },
  { icon: Youtube, href: "https://youtube.com/@bestpickpro", label: "YouTube" },
  { icon: Instagram, href: "https://instagram.com/bestpickpro", label: "Instagram" },
  { icon: Facebook, href: "https://facebook.com/bestpickpro", label: "Facebook" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30 mt-20">
      <div className="container-max section-padding py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl mb-4">
              <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-brand-500 to-brand-700 rounded-lg">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <span className="gradient-text">{SITE_NAME}</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              Expert reviews and honest comparisons to help you buy smarter. We test hundreds of products so you don't have to.
            </p>
            <div className="flex gap-3">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h3 className="font-semibold text-sm mb-4">{group}</h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-border mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground text-center sm:text-right max-w-md">
            {SITE_NAME} is a participant in the Amazon Services LLC Associates Program.
            As an Amazon Associate we earn from qualifying purchases.{" "}
            <Link href="/affiliate-disclosure" className="underline hover:text-foreground">
              Affiliate Disclosure
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
