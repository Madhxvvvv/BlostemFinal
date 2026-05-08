import { tavilySearch } from '../lib/tavily.js';
import { BATTLECARD_SECTIONS } from '../schema/battlecardSchema.js';

/**
 * Takes the query map from queryPlanner and runs all searches in parallel.
 * Returns:
 * {
 *   overview: [ { url, title, content }, ... ],
 *   positioning: [ ... ],
 *   ...
 * }
 */
export async function runResearch(queries) {
  // Skip sources section — no search needed
  const sectionsToSearch = BATTLECARD_SECTIONS.filter((s) => s !== 'sources');

  const results = await Promise.all(
    sectionsToSearch.map(async (section) => {
      const query = queries[section];
      if (!query) return [section, []];
      const hits = await tavilySearch(query, 3);
      return [section, hits];
    })
  );

  const searchResults = Object.fromEntries(results);
  searchResults.sources = []; // placeholder

  const totalHits = Object.values(searchResults).flat().length;
  console.log(`[researcher] ${totalHits} results across ${sectionsToSearch.length} sections`);

  return searchResults;
}