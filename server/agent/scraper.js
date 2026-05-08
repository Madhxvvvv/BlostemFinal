import { scrapeUrl } from '../lib/firecrawl.js';
import { BATTLECARD_SECTIONS } from '../schema/battlecardSchema.js';

/**
 * For each section, scrapes top 2 URLs from Tavily results via Firecrawl.
 * Falls back to Tavily snippet if scrape fails.
 *
 * Returns:
 * {
 *   overview: { raw: "combined markdown text", citations: [{ url, snippet }] },
 *   ...
 * }
 */
export async function scrapeResearch(searchResults) {
  const scraped = {};

  await Promise.all(
    BATTLECARD_SECTIONS.map(async (section) => {
      const hits = searchResults[section] ?? [];

      if (!hits.length) {
        scraped[section] = { raw: '', citations: [] };
        return;
      }

      // Take top 2 URLs for scraping
      const top2 = hits.slice(0, 2);

      const scrapeResults = await Promise.all(
        top2.map(async (hit) => {
          const markdown = await scrapeUrl(hit.url);
          return {
            url: hit.url,
            // Use scraped markdown if available, fallback to Tavily snippet
            text: markdown ?? hit.content ?? '',
            snippet: hit.content?.slice(0, 200) ?? '',
          };
        })
      );

      // Combine all text for this section
      const raw = scrapeResults
        .map((r) => `SOURCE: ${r.url}\n${r.text}`)
        .join('\n\n---\n\n');

      const citations = scrapeResults
        .filter((r) => r.text)
        .map((r) => ({ url: r.url, snippet: r.snippet }));

      scraped[section] = { raw, citations };
    })
  );

  const totalCitations = Object.values(scraped).flatMap((s) => s.citations).length;
  console.log(`[scraper] done — ${totalCitations} citations collected`);

  return scraped;
}