"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";

const testimonials = [
  {
    name: "Sarah Mitchell",
    role: "Home Cook & Food Blogger",
    avatar: "SM",
    rating: 5,
    text: "BestPickPro saved me hours of research. Their air fryer comparison was incredibly detailed — I bought the Ninja AF101 based on their review and absolutely love it!",
  },
  {
    name: "James Chen",
    role: "PC Gaming Enthusiast",
    avatar: "JC",
    rating: 5,
    text: "The gaming monitor comparison guide is insanely thorough. Response times, color accuracy, HDR support — everything I needed to know before spending $300+.",
  },
  {
    name: "Maria Rodriguez",
    role: "Budget-Conscious Mom",
    avatar: "MR",
    rating: 5,
    text: "I love how they clearly explain value for money. The 'Best Value Pick' badge makes decisions so much easier when I'm shopping on a budget.",
  },
  {
    name: "Alex Thompson",
    role: "Tech Reviewer",
    avatar: "AT",
    rating: 5,
    text: "As someone who reviews products professionally, I appreciate BestPickPro's methodology. Their testing criteria are solid and their scores are fair.",
  },
  {
    name: "Emily Watson",
    role: "Interior Designer",
    avatar: "EW",
    rating: 5,
    text: "Found the perfect kitchen appliances through their guides. The specs tables are easy to understand and the pros/cons lists are genuinely helpful.",
  },
  {
    name: "David Park",
    role: "Small Business Owner",
    avatar: "DP",
    rating: 5,
    text: "I use BestPickPro for all my office equipment purchases. Their comparisons have saved our team thousands of dollars in bad purchasing decisions.",
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-20 section-padding bg-muted/30">
      <div className="container-max">
        <div className="text-center mb-12">
          <p className="text-brand-500 text-sm font-semibold uppercase tracking-wider mb-2">
            What Readers Say
          </p>
          <h2 className="text-3xl font-bold">Trusted by 500,000+ Smart Shoppers</h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
            Real reviews from real people who made smarter buying decisions with BestPickPro.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="h-full">
                <CardContent className="p-6">
                  <Quote className="h-6 w-6 text-brand-500/40 mb-3" />
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    "{t.text}"
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-sm font-bold shrink-0">
                      {t.avatar}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                    <div className="ml-auto flex">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star key={j} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
