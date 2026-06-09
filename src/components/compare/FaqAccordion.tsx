"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Faq {
  id: string;
  question: string;
  answer: string;
}

interface Props {
  faqs: Faq[];
}

export function FaqAccordion({ faqs }: Props) {
  return (
    <Accordion.Root type="multiple" className="space-y-3">
      {faqs.map((faq) => (
        <Accordion.Item
          key={faq.id}
          value={faq.id}
          className="border border-border rounded-xl overflow-hidden"
        >
          <Accordion.Trigger className="flex w-full items-center justify-between px-5 py-4 text-left font-medium hover:bg-muted/50 transition-colors group data-[state=open]:bg-muted/50">
            <span className="pr-4 text-sm sm:text-base">{faq.question}</span>
            <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 transition-transform group-data-[state=open]:rotate-180" />
          </Accordion.Trigger>
          <Accordion.Content className="px-5 py-4 text-sm text-muted-foreground leading-relaxed border-t border-border data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up overflow-hidden">
            {faq.answer}
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
