"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ExternalLink, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AffiliateLink } from "@/types";

interface Props {
  link: AffiliateLink;
  size?: "sm" | "default" | "lg";
  className?: string;
  label?: string;
}

export function AffiliateButton({ link, size = "default", className, label }: Props) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/affiliate/click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ linkId: link.id }),
      });
      const data = await res.json();
      window.open(data.url || link.url, "_blank", "noopener noreferrer");
    } catch {
      window.open(link.url, "_blank", "noopener noreferrer");
    } finally {
      setLoading(false);
    }
  };

  const isAmazon = link.network === "AMAZON";
  const buttonLabel = label || (isAmazon ? "Check Price on Amazon" : `Buy on ${link.label || link.network}`);

  return (
    <Button
      variant={isAmazon ? "amazon" : "default"}
      size={size}
      loading={loading}
      onClick={handleClick}
      className={cn("gap-2", className)}
    >
      {isAmazon ? (
        <ShoppingCart className="h-4 w-4" />
      ) : (
        <ExternalLink className="h-4 w-4" />
      )}
      {buttonLabel}
    </Button>
  );
}
