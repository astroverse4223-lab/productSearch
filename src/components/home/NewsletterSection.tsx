"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Mail, CheckCircle2 } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="py-20 section-padding">
      <div className="container-max">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 p-12 text-center text-white"
        >
          {/* Decorative blobs */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />

          <div className="relative z-10 max-w-xl mx-auto">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl mb-6">
              <Mail className="h-8 w-8" />
            </div>

            <h2 className="text-3xl font-bold mb-3">
              Get Expert Deals Delivered
            </h2>
            <p className="text-brand-100 mb-8">
              Join 50,000+ smart shoppers. Get weekly roundups of the best deals, new comparison guides, and exclusive offers — no spam, ever.
            </p>

            {status === "success" ? (
              <div className="flex items-center justify-center gap-3 py-4 px-6 bg-white/10 rounded-2xl">
                <CheckCircle2 className="h-6 w-6 text-emerald-300" />
                <p className="font-medium">Check your inbox to confirm your subscription!</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="flex-1 h-12 px-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-brand-200 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all text-sm"
                />
                <Button
                  type="submit"
                  loading={status === "loading"}
                  className="bg-white text-brand-700 hover:bg-brand-50 font-semibold h-12 px-6 rounded-xl whitespace-nowrap"
                >
                  Subscribe Free
                </Button>
              </form>
            )}

            {status === "error" && (
              <p className="text-red-300 text-sm mt-3">Something went wrong. Please try again.</p>
            )}

            <p className="text-xs text-brand-200 mt-4">
              No spam. Unsubscribe anytime. Read our{" "}
              <a href="/privacy" className="underline hover:text-white">
                Privacy Policy
              </a>
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
