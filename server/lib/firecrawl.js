import FirecrawlApp from '@mendable/firecrawl-js';

const client = new FirecrawlApp({ apiKey: process.env.FIRECRAWL_API_KEY });

export async function scrapeUrl(url) {
  try {
    const res = await client.scrape(url, { formats: ['markdown'] });
    if (!res.success) return null;
    return res.data?.markdown?.slice(0, 3000) ?? res.markdown?.slice(0, 3000) ?? null;
  } catch (err) {
    console.warn(`[firecrawl] failed for ${url}:`, err.message);
    return null;
  }
}