import { planQueries } from './queryPlanner.js';
import { runResearch } from './researcher.js';
import { scrapeResearch } from './scraper.js';
import { synthesize } from './synthesizer.js';
import Battlecard from '../schema/Battlecard.model.js';

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

const noop = () => {};

export async function runResearchPipeline(competitorName, onProgress = noop) {
  const start = Date.now();
  console.log(`\n[orchestrator] starting research for: ${competitorName}`);

  onProgress('plan');
  const queries = await planQueries(competitorName);

  onProgress('research');
  const searchResults = await runResearch(queries);

  onProgress('scrape');
  const scrapedData = await scrapeResearch(searchResults);

  const elapsedMs = Date.now() - start;
  console.log(`[orchestrator] research complete in ${elapsedMs}ms`);

  return { competitor: competitorName, scrapedData, elapsedMs };
}

function fromCache(key, cached) {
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

async function executePipeline(key, competitorName, onProgress) {
  const start = Date.now();

  onProgress('cache');
  const cached = await Battlecard.findOne({ competitor: key })
    .sort({ createdAt: -1 })
    .lean();

  if (cached) {
    const ageMs = Date.now() - new Date(cached.createdAt).getTime();
    if (ageMs < CACHE_TTL_MS) {
      console.log(`[orchestrator] cache hit for "${key}" (${Math.round(ageMs / 60000)}m old)`);
      return fromCache(key, cached);
    }
  }

  const { scrapedData } = await runResearchPipeline(key, onProgress);

  onProgress('synthesize');
  console.log('[orchestrator] synthesizing battlecard...');
  const sections = await synthesize(competitorName, scrapedData);

  const elapsedMs = Date.now() - start;
  console.log(`[orchestrator] full pipeline done in ${elapsedMs}ms`);

  onProgress('save');
  await Battlecard.create({ competitor: key, elapsedMs, ...sections });

  return { competitor: key, elapsedMs, cached: false, ...sections };
}

// A single generation is expensive (Tavily + Firecrawl + Groq). The POST and SSE
// routes both request the same competitor at almost the same moment, so identical
// in-flight runs are shared instead of executed twice.
const inFlight = new Map();

export function runFullPipeline(competitorName, onProgress) {
  const key = competitorName.toLowerCase().trim();
  let entry = inFlight.get(key);

  if (!entry) {
    entry = { listeners: new Set(), lastStage: null };
    entry.promise = executePipeline(key, competitorName, (stage) => {
      entry.lastStage = stage;
      entry.listeners.forEach((fn) => fn(stage));
    });
    entry.promise.catch(noop).finally(() => inFlight.delete(key));
    inFlight.set(key, entry);
  }

  if (onProgress) {
    // A subscriber joining mid-run still needs to see where the pipeline is.
    if (entry.lastStage) onProgress(entry.lastStage);
    entry.listeners.add(onProgress);
    entry.promise.catch(noop).finally(() => entry.listeners.delete(onProgress));
  }

  return entry.promise;
}
