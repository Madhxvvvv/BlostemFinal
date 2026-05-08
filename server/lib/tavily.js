import { tavily } from '@tavily/core';
import pLimit from 'p-limit';

if (!process.env.TAVILY_API_KEY) {
  throw new Error('TAVILY_API_KEY missing from .env');
}

const client = tavily({ apiKey: process.env.TAVILY_API_KEY });

// Max 5 concurrent Tavily calls — prevents 429s on free tier
const limit = pLimit(5);

/**
 * Search Tavily for a query.
 * Returns array of { url, content, title } — top `maxResults` results.
 */
export async function tavilySearch(query, maxResults = 3) {
  return limit(async () => {
    try {
      const res = await client.search(query, {
        maxResults,
        includeAnswer: false,
        searchDepth: 'basic',
      });
      return res.results.map((r) => ({
        url: r.url,
        title: r.title,
        content: r.content,
      }));
    } catch (err) {
      console.warn(`[tavily] failed for "${query}":`, err.message);
      return []; // non-fatal — scraper falls back to empty
    }
  });
}