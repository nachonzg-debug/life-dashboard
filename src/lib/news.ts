import { translateToEnglish } from "./translate";

export interface NewsItem {
  region: "netherlands" | "spain" | "world";
  label: string;
  title: string;
  link: string;
  source: string;
}

const FEEDS: {
  region: NewsItem["region"];
  label: string;
  source: string;
  url: string;
  lang?: "nl" | "es";
}[] = [
  {
    region: "netherlands",
    label: "Netherlands",
    source: "NOS",
    url: "https://feeds.nos.nl/nosnieuwsalgemeen",
    lang: "nl",
  },
  {
    region: "spain",
    label: "Spain",
    source: "elDiario.es",
    url: "https://www.eldiario.es/rss/",
    lang: "es",
  },
  {
    region: "world",
    label: "World",
    source: "BBC World",
    url: "http://feeds.bbci.co.uk/news/world/rss.xml",
  },
];

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'");
}

function firstItem(xml: string): { title: string; link: string } | null {
  const itemMatch = xml.match(/<item\b[\s\S]*?<\/item>/i);
  if (!itemMatch) return null;
  const item = itemMatch[0];

  const titleMatch = item.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
  const linkMatch = item.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i);

  if (!titleMatch) return null;
  return {
    title: decodeEntities(titleMatch[1].trim()),
    link: linkMatch ? decodeEntities(linkMatch[1].trim()) : "",
  };
}

async function fetchFeed(feed: (typeof FEEDS)[number]): Promise<NewsItem | null> {
  try {
    const res = await fetch(feed.url, {
      cache: "no-store",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; life-dashboard/1.0)" },
    });
    if (!res.ok) return null;
    const xml = await res.text();
    const item = firstItem(xml);
    if (!item) return null;
    const title = feed.lang ? await translateToEnglish(item.title, feed.lang) : item.title;
    return { region: feed.region, label: feed.label, source: feed.source, title, link: item.link };
  } catch {
    return null;
  }
}

export async function fetchTopNews(): Promise<NewsItem[]> {
  const results = await Promise.all(FEEDS.map(fetchFeed));
  return results.filter((r): r is NewsItem => r !== null);
}
