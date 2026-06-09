"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Users, Star, Award, Clock, BarChart } from "lucide-react";

const stats = [
  { icon: BarChart, value: "500+", label: "Products Reviewed" },
  { icon: Users, value: "500K+", label: "Monthly Readers" },
  { icon: Star, value: "4.9/5", label: "Average Rating" },
  { icon: Award, value: "8 Years", label: "Expert Experience" },
  { icon: Clock, value: "Weekly", label: "New Comparisons" },
  { icon: ShieldCheck, value: "100%", label: "Unbiased Reviews" },
];

export function TrustSignals() {
  return (
    <section className="py-12 section-padding border-y border-border bg-muted/20">
      <div className="container-max">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="flex flex-col items-center text-center"
              >
                <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center mb-2">
                  <Icon className="h-5 w-5 text-brand-500" />
                </div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
