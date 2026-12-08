"use client";

import { useEffect, useState } from "react";
import { RefreshCw, ExternalLink, TrendingUp, TrendingDown } from "lucide-react";
import { PageHeader, DecoCard, SectionTitle, EmptyState, Button } from "@/components/ui";
import { Sparkline } from "@/components/news/Sparkline";
import type { NewsItem } from "@/lib/news";
import type { MarketQuote } from "@/lib/markets";

type Status = "idle" | "loading" | "done" | "error";

export default function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsStatus, setNewsStatus] = useState<Status>("idle");

  const [markets, setMarkets] = useState<MarketQuote[]>([]);
  const [marketsStatus, setMarketsStatus] = useState<Status>("idle");

  async function loadNews() {
    setNewsStatus("loading");
    try {
      const res = await fetch("/api/news", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load news");
      setNews(data.news);
      setNewsStatus("done");
    } catch {
      setNewsStatus("error");
    }
  }

  async function loadMarkets() {
    setMarketsStatus("loading");
    try {
      const res = await fetch("/api/markets", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load markets");
      setMarkets(data.markets);
      setMarketsStatus("done");
    } catch {
      setMarketsStatus("error");
    }
  }

  useEffect(() => {
    // Intentional: loads once on mount; both loaders set state asynchronously
    // after their own fetch resolves, not synchronously in the effect body.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadNews();
    loadMarkets();
  }, []);

  return (
    <div className="px-5">
      <PageHeader title="What's Happening?" subtitle="Top headlines and a market check-in." />

      <section className="mb-6">
        <SectionTitle
          right={
            <Button variant="ghost" onClick={loadNews} disabled={newsStatus === "loading"}>
              <RefreshCw size={13} className={newsStatus === "loading" ? "animate-spin" : ""} />
            </Button>
          }
        >
          Top Headlines
        </SectionTitle>

        {newsStatus === "loading" && news.length === 0 ? (
          <EmptyState>Loading headlines…</EmptyState>
        ) : newsStatus === "error" ? (
          <EmptyState>Couldn&apos;t load news right now.</EmptyState>
        ) : news.length === 0 ? (
          <EmptyState>No headlines yet.</EmptyState>
        ) : (
          <div className="space-y-2">
            {news.map((n) => (
              <a
                key={n.region}
                href={n.link}
                target="_blank"
                rel="noopener noreferrer"
                className="deco-card block p-4 transition-colors hover:bg-white/5"
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-gold-bright)]">
                    {n.label}
                  </span>
                  <ExternalLink size={12} className="text-[#76767f]" />
                </div>
                <p className="text-sm text-[#e7e7ea]">{n.title}</p>
                <p className="mt-1 text-[11px] text-[#76767f]">{n.source}</p>
              </a>
            ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <SectionTitle
          right={
            <Button variant="ghost" onClick={loadMarkets} disabled={marketsStatus === "loading"}>
              <RefreshCw size={13} className={marketsStatus === "loading" ? "animate-spin" : ""} />
            </Button>
          }
        >
          Markets
        </SectionTitle>

        {marketsStatus === "loading" && markets.length === 0 ? (
          <EmptyState>Loading markets…</EmptyState>
        ) : marketsStatus === "error" ? (
          <EmptyState>Couldn&apos;t load market data right now.</EmptyState>
        ) : markets.length === 0 ? (
          <EmptyState>No market data yet.</EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {markets.map((m) => {
              const positive = m.changePct >= 0;
              return (
                <DecoCard key={m.symbol} className="space-y-1.5">
                  <p className="truncate text-xs text-[#9a9aa4]">{m.label}</p>
                  <p className="font-display text-base text-[#e7e7ea]">
                    {m.currentPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </p>
                  <Sparkline prices={m.prices} positive={positive} />
                  <p
                    className={`flex items-center gap-1 text-xs ${
                      positive ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {positive ? "+" : ""}
                    {m.changePct.toFixed(2)}%
                  </p>
                </DecoCard>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
