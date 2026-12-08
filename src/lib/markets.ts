export interface MarketNews {
  title: string;
  link: string;
  publisher: string;
}

export interface MarketQuote {
  symbol: string;
  label: string;
  prices: number[]; // daily closes, oldest to newest, nulls stripped
  currentPrice: number;
  changePct: number; // vs previous close in the series
  news: MarketNews[];
}

const TICKERS: { symbol: string; label: string }[] = [
  { symbol: "QQQ", label: "QQQ" },
  { symbol: "NVDA", label: "NVIDIA" },
  { symbol: "ASML", label: "ASML" },
  { symbol: "XAUUSD=X", label: "Gold (XAU/USD)" },
  { symbol: "TSM", label: "TSMC" },
  { symbol: "MELI", label: "MercadoLibre" },
  { symbol: "^IBEX", label: "IBEX 35" },
  { symbol: "^IXIC", label: "NASDAQ Composite" },
  { symbol: "^GSPC", label: "S&P 500" },
  { symbol: "BTC-USD", label: "Bitcoin" },
];

async function fetchNews(symbol: string): Promise<MarketNews[]> {
  try {
    const res = await fetch(
      `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(
        symbol
      )}&newsCount=3&quotesCount=0`,
      {
        cache: "no-store",
        headers: { "User-Agent": "Mozilla/5.0 (compatible; life-dashboard/1.0)" },
      }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const items: { title: string; link: string; publisher: string }[] = data?.news ?? [];
    return items.slice(0, 2).map((n) => ({ title: n.title, link: n.link, publisher: n.publisher }));
  } catch {
    return [];
  }
}

async function fetchOne(symbol: string, label: string): Promise<MarketQuote | null> {
  try {
    const [chartRes, news] = await Promise.all([
      fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1mo&interval=1d`,
        {
          cache: "no-store",
          headers: { "User-Agent": "Mozilla/5.0 (compatible; life-dashboard/1.0)" },
        }
      ),
      fetchNews(symbol),
    ]);
    if (!chartRes.ok) return null;
    const data = await chartRes.json();
    const result = data?.chart?.result?.[0];
    const closes: (number | null)[] = result?.indicators?.quote?.[0]?.close ?? [];
    const prices = closes.filter((c): c is number => typeof c === "number");
    if (prices.length < 2) return null;

    const currentPrice = prices[prices.length - 1];
    const prevPrice = prices[prices.length - 2];
    const changePct = ((currentPrice - prevPrice) / prevPrice) * 100;

    return { symbol, label, prices, currentPrice, changePct, news };
  } catch {
    return null;
  }
}

export async function fetchMarkets(): Promise<MarketQuote[]> {
  const results = await Promise.all(TICKERS.map((t) => fetchOne(t.symbol, t.label)));
  return results.filter((r): r is MarketQuote => r !== null);
}
