import { planQueries } from './queryPlanner.js';
import { runResearch } from './researcher.js';
import { scrapeResearch } from './scraper.js';
import { synthesize } from './synthesizer.js';
import Battlecard from '../schema/Battlecard.model.js';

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

export async function runFullPipeline(competitorName) {
  const start = Date.now();
  const key   = competitorName.toLowerCase().trim();

  // Cache check
  const cached = await Battlecard.findOne({ competitor: key })
    .sort({ createdAt: -1 })
    .lean();

  if (cached) {
    const ageMs = Date.now() - new Date(cached.createdAt).getTime();
    if (ageMs < 24 * 60 * 60 * 1000) {
      console.log(`[orchestrator] cache hit for "${key}" (${Math.round(ageMs / 60000)}m old)`);
      return {
        competitor:         key,
        elapsedMs:          cached.elapsedMs,
        cached:             true,
        overview:           cached.overview,
        core_product:       cached.core_product,
        pricing:            cached.pricing,
        recent_launches:    cached.recent_launches,
        customer_sentiment: cached.customer_sentiment,
        our_vs_them:        cached.our_vs_them,
        objection_handlers: cached.objection_handlers,
        citations:          cached.citations,
      };
    }
  }

  // Research
  const { scrapedData } = await runResearchPipeline(key);

  // Synthesize
  console.log('[orchestrator] synthesizing battlecard...');
  const sections = await synthesize(competitorName, scrapedData);
  console.log('[synthesizer output]', JSON.stringify(sections, null, 2).slice(0, 500));

  const elapsedMs = Date.now() - start;
  console.log(`[orchestrator] full pipeline done in ${elapsedMs}ms`);

  // Persist
  await Battlecard.create({
    competitor: key,
    elapsedMs,
    ...sections,
  });

  return { competitor: key, elapsedMs, cached: false, ...sections };
}