"use client";

import { useEffect, useState } from "react";
import { RefreshCw, ExternalLink, TrendingUp, TrendingDown, Globe2, LineChart } from "lucide-react";
import { PageHeader, DecoCard, EmptyState, Button } from "@/components/ui";
import { Sparkline } from "@/components/news/Sparkline";
import type { NewsItem } from "@/lib/news";
import type { MarketQuote } from "@/lib/markets";

type Status = "idle" | "loading" | "done" | "error";

function BigSectionTitle({
  icon,
  children,
  right,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-[#f2f2f4]">
        {icon}
        {children}
      </h2>
      {right}
    </div>
  );
}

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
        <BigSectionTitle
          icon={<Globe2 size={19} className="text-neon-cyan" />}
          right={
            <Button variant="ghost" onClick={loadNews} disabled={newsStatus === "loading"}>
              <RefreshCw size={13} className={newsStatus === "loading" ? "animate-spin" : ""} />
            </Button>
          }
        >
          Top Headlines
        </BigSectionTitle>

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
        <BigSectionTitle
          icon={<LineChart size={19} className="text-[var(--color-gold-bright)]" />}
          right={
            <Button variant="ghost" onClick={loadMarkets} disabled={marketsStatus === "loading"}>
              <RefreshCw size={13} className={marketsStatus === "loading" ? "animate-spin" : ""} />
            </Button>
          }
        >
          Markets
        </BigSectionTitle>

        {marketsStatus === "loading" && markets.length === 0 ? (
          <EmptyState>Loading markets…</EmptyState>
        ) : marketsStatus === "error" ? (
          <EmptyState>Couldn&apos;t load market data right now.</EmptyState>
        ) : markets.length === 0 ? (
          <EmptyState>No market data yet.</EmptyState>
        ) : (
          <div className="space-y-2.5">
            {markets.map((m) => {
              const positive = m.changePct >= 0;
              return (
                <DecoCard key={m.symbol} className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs text-[#9a9aa4]">{m.label}</p>
                      <p className="font-display text-base text-[#e7e7ea]">
                        {m.currentPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </p>
                      <p
                        className={`flex items-center gap-1 text-xs ${
                          positive ? "text-green-400" : "text-red-400"
                        }`}
                      >
                        {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {positive ? "+" : ""}
                        {m.changePct.toFixed(2)}%
                      </p>
                    </div>
                    <div className="w-28 shrink-0">
                      <Sparkline prices={m.prices} positive={positive} />
                    </div>
                  </div>
                  {m.news.length > 0 && (
                    <div className="space-y-1 border-t border-white/5 pt-2">
                      {m.news.map((n) => (
                        <a
                          key={n.link}
                          href={n.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-start gap-1.5 text-[11px] text-[#9a9aa4] hover:text-[#c7c7cf]"
                        >
                          <ExternalLink size={10} className="mt-0.5 shrink-0" />
                          <span>
                            {n.title}
                            <span className="text-[#76767f]"> · {n.publisher}</span>
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </DecoCard>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
