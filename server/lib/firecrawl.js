import FirecrawlApp from '@mendable/firecrawl-js';

if (!process.env.FIRECRAWL_API_KEY) {
  throw new Error('FIRECRAWL_API_KEY missing from .env');
}

const client = new FirecrawlApp({ apiKey: process.env.FIRECRAWL_API_KEY });

/**
 * Scrape a single URL → returns clean markdown text.
 * Returns null on failure — callers must handle null gracefully.
 */
export async function scrapeUrl(url) {
  try {
    const res = await client.scrapeUrl(url, { formats: ['markdown'] });
    if (!res.success) return null;
    // Trim to 3000 chars to keep LLM context lean
    return res.markdown?.slice(0, 3000) ?? null;
  } catch (err) {
    console.warn(`[firecrawl] failed for ${url}:`, err.message);
    return null;
  }
}