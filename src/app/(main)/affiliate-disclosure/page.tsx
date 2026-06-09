import { buildMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Affiliate Disclosure",
  description: `Learn about ${SITE_NAME}'s affiliate relationships and how we earn commissions.`,
  path: "/affiliate-disclosure",
  noIndex: false,
});

export default function AffiliatDisclosurePage() {
  return (
    <div className="container-max section-padding py-16 max-w-3xl">
      <h1 className="text-4xl font-extrabold mb-6">Affiliate Disclosure</h1>
      <div className="prose-bestpick space-y-4 text-muted-foreground">
        <p>
          <strong className="text-foreground">{SITE_NAME}</strong> is a participant in the Amazon Services LLC Associates Program, an affiliate advertising program designed to provide a means for sites to earn advertising fees by advertising and linking to Amazon.com.
        </p>
        <p>
          We also participate in other affiliate programs. When you click on certain links on our site and make a purchase, we may earn a commission at <strong className="text-foreground">no additional cost to you</strong>.
        </p>
        <h2 className="text-foreground">How it Works</h2>
        <p>
          When you click on an affiliate link and make a purchase, the retailer pays us a small commission. This is how we're able to maintain {SITE_NAME} and keep our content free for readers.
        </p>
        <h2 className="text-foreground">Our Promise to You</h2>
        <p>
          Affiliate commissions do NOT influence our editorial content. Our product reviews and comparisons are based entirely on our independent testing and research. We will never recommend a product solely because it pays a higher commission.
        </p>
        <p>
          We only recommend products that we genuinely believe provide value to our readers. If we don't like a product, we say so — even if it would have earned us a commission.
        </p>
        <h2 className="text-foreground">Affiliate Networks We Work With</h2>
        <ul>
          <li>Amazon Associates</li>
          <li>ShareASale</li>
          <li>Commission Junction (CJ Affiliate)</li>
          <li>Impact</li>
          <li>Direct merchant partnerships</li>
        </ul>
        <p>
          If you have any questions about our affiliate relationships, please <a href="/contact" className="text-brand-500 hover:underline">contact us</a>.
        </p>
        <p className="text-sm">Last updated: {new Date().toLocaleDateString("en-US", { dateStyle: "long" })}</p>
      </div>
    </div>
  );
}
