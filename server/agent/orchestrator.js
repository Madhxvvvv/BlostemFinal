import { planQueries } from './queryPlanner.js';
import { runResearch } from './researcher.js';
import { scrapeResearch } from './scraper.js';
 // import { synthesize } from './synthesizer.js';
import Battlecard from '../schema/Battlecard.model.js';

/**
 * M2: competitor name -> raw scraped data per section.
 * Kept separate so tests can run research without synthesis.
 */
export async function runResearchPipeline(competitorName) {
  const start = Date.now();
  console.log(`\n[orchestrator] starting research for: ${competitorName}`);

  const queries       = await planQueries(competitorName);
  const searchResults = await runResearch(queries);
  const scrapedData   = await scrapeResearch(searchResults);

  const elapsedMs = Date.now() - start;
  console.log(`[orchestrator] research complete in ${elapsedMs}ms`);

  return { competitor: competitorName, scrapedData, elapsedMs };
}

/**
 * M3: full pipeline - research + synthesis + MongoDB cache.
 *
 * Returns:
 * {
 *   competitor: string,
 *   sections:   { [section]: { label, content, citations } },
 *   elapsedMs:  number,
 *   cached:     boolean
 * }
 */
export async function runFullPipeline(competitorName) {
  const start = Date.now();
  const key   = competitorName.toLowerCase().trim();

  // Check MongoDB cache - skip full pipeline if result is < 24h old
  const cached = await Battlecard.findOne({ competitor: key })
    .sort({ createdAt: -1 })
    .lean();

  if (cached) {
    const ageMs = Date.now() - new Date(cached.createdAt).getTime();
    if (ageMs < 24 * 60 * 60 * 1000) {
      console.log(`[orchestrator] cache hit for "${key}" (${Math.round(ageMs / 60000)}m old)`);
      return {
        competitor: key,
        sections:   cached.sections,
        elapsedMs:  cached.elapsedMs,
        cached:     true,
      };
    }
  }

  // Steps 1-3: research (M2)
  const { scrapedData } = await runResearchPipeline(key);

  // Step 4: synthesize via Gemini (M3)
  console.log('[orchestrator] synthesizing battlecard...');
  const sections = await synthesize(competitorName, scrapedData);

  const elapsedMs = Date.now() - start;
  console.log(`[orchestrator] full pipeline done in ${elapsedMs}ms`);

  // Step 5: persist to MongoDB
  await Battlecard.create({
    competitor:  key,
    sections,
    elapsedMs,
    generatedAt: new Date(),
  });

  return { competitor: key, sections, elapsedMs, cached: false };
}