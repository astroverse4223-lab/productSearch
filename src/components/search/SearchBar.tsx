"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight, Tag, FileText, Package } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { cn, parseArr } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";

interface SearchResult {
  products: any[];
  articles: any[];
  categories: any[];
  total: number;
}

interface SearchBarProps {
  autoFocus?: boolean;
  onClose?: () => void;
  className?: string;
}

export function SearchBar({ autoFocus, onClose, className }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults(null);
      return;
    }
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`)
      .then((r) => r.json())
      .then(setResults)
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
      onClose?.();
    }
  };

  const hasResults = results && results.total > 0;

  return (
    <div className={cn("relative w-full", className)}>
      <form onSubmit={handleSubmit}>
        <div className="relative flex items-center">
          <Search className="absolute left-4 h-5 w-5 text-muted-foreground pointer-events-none" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, comparisons, categories..."
            className="w-full h-14 pl-12 pr-12 rounded-2xl border-2 border-border bg-background/95 backdrop-blur-sm text-foreground placeholder:text-muted-foreground focus:border-brand-500 focus:outline-none transition-colors shadow-xl text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(""); setResults(null); }}
              className="absolute right-4 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>

      {/* Results dropdown */}
      {(loading || hasResults) && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-2xl border border-border bg-background/95 backdrop-blur-sm shadow-2xl overflow-hidden z-50">
          {loading ? (
            <div className="p-6 text-center text-muted-foreground text-sm">Searching...</div>
          ) : hasResults && results ? (
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {results.categories.length > 0 && (
                <div className="mb-2">
                  <p className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Tag className="h-3 w-3" /> Categories
                  </p>
                  {results.categories.map((cat: any) => (
                    <Link
                      key={cat.id}
                      href={`/categories/${cat.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent transition-colors"
                    >
                      <span className="text-sm font-medium">{cat.name}</span>
                    </Link>
                  ))}
                </div>
              )}

              {results.articles.length > 0 && (
                <div className="mb-2">
                  <p className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <FileText className="h-3 w-3" /> Comparisons
                  </p>
                  {results.articles.map((article: any) => (
                    <Link
                      key={article.id}
                      href={`/compare/${article.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent transition-colors"
                    >
                      <span className="text-sm">{article.title}</span>
                    </Link>
                  ))}
                </div>
              )}

              {results.products.length > 0 && (
                <div>
                  <p className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Package className="h-3 w-3" /> Products
                  </p>
                  {results.products.slice(0, 5).map((product: any) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent transition-colors"
                    >
                      {parseArr(product.images)[0] && (
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted shrink-0">
                          <Image
                            src={parseArr(product.images)[0]}
                            alt={product.name}
                            width={40}
                            height={40}
                            className="object-cover w-full h-full"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.category?.name}</p>
                      </div>
                      {product.price && (
                        <span className="ml-auto text-sm font-semibold text-brand-500 shrink-0">
                          ${product.price}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )}

              <div className="border-t border-border p-2 mt-2">
                <Link
                  href={`/search?q=${encodeURIComponent(query)}`}
                  onClick={onClose}
                  className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-brand-500 hover:bg-accent rounded-xl transition-colors"
                >
                  View all results for "{query}"
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
