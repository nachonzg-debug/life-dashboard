/** Translates text to English via MyMemory's free, keyless translation API. */
export async function translateToEnglish(text: string, sourceLang: "nl" | "es"): Promise<string> {
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text
    )}&langpair=${sourceLang}|en`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return text;
    const data = await res.json();
    const translated = data?.responseData?.translatedText;
    return typeof translated === "string" && translated.length > 0 ? translated : text;
  } catch {
    return text;
  }
}
