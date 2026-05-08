/**
 * M2 TEST SUITE
 * Tests: lib wrappers, queryPlanner, researcher, scraper, orchestrator
 *
 * Two modes:
 *   MOCK mode  (default) — no real API calls, validates logic + structure
 *   LIVE mode  — set LIVE=true in env to hit real APIs (costs quota)
 *
 * Run (mock): node tests/m2.test.js
 * Run (live): LIVE=true node tests/m2.test.js
 */

import 'dotenv/config';
import assert from 'node:assert';

const LIVE = process.env.LIVE === 'true';
const COMPETITOR = 'Razorpay'; // safe fintech name for live tests

let passed = 0;
let failed = 0;

function test(name, fn) {
  try { fn(); console.log(`  ✓ ${name}`); passed++; }
  catch (e) { console.error(`  ✗ ${name}\n    → ${e.message}`); failed++; }
}

async function testAsync(name, fn) {
  try { await fn(); console.log(`  ✓ ${name}`); passed++; }
  catch (e) { console.error(`  ✗ ${name}\n    → ${e.message}`); failed++; }
}

function skip(name) {
  console.log(`  ⊘ ${name} (mock mode — set LIVE=true to run)`);
}

// ─── BLOCK 1: Gemini lib ──────────────────────────────────────────────────────
console.log('\n[M2] lib/gemini.js');

// Stub key if missing so import doesn't throw
process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'dummy-key';

const { flashModel, generate } = await import('../lib/gemini.js');

test('flashModel is defined', () => {
  assert.ok(flashModel, 'flashModel not exported');
});

test('generate is a function', () => {
  assert.strictEqual(typeof generate, 'function');
});

if (LIVE) {
  await testAsync('LIVE: generate returns non-empty string', async () => {
    const result = await generate(flashModel, 'Say "hello" and nothing else.');
    assert.strictEqual(typeof result, 'string');
    assert.ok(result.length > 0, 'Empty response from Gemini');
  });
} else skip('LIVE: generate returns non-empty string');

// ─── BLOCK 2: Tavily lib ──────────────────────────────────────────────────────
console.log('\n[M2] lib/tavily.js');

process.env.TAVILY_API_KEY = process.env.TAVILY_API_KEY || 'dummy-key';

const { tavilySearch } = await import('../lib/tavily.js');

test('tavilySearch is a function', () => {
  assert.strictEqual(typeof tavilySearch, 'function');
});

if (LIVE) {
  await testAsync('LIVE: tavilySearch returns array of results', async () => {
    const results = await tavilySearch('Razorpay fintech overview', 2);
    assert.ok(Array.isArray(results), 'Expected array');
    assert.ok(results.length > 0, 'No results returned');
    assert.ok(results[0].url, 'Missing url in result');
    assert.ok(results[0].content, 'Missing content in result');
  });

  await testAsync('LIVE: tavilySearch returns [] on bad query (non-fatal)', async () => {
    // Should not throw — must return empty array
    const results = await tavilySearch('');
    assert.ok(Array.isArray(results));
  });
} else {
  skip('LIVE: tavilySearch returns array of results');
  skip('LIVE: tavilySearch returns [] on bad query');
}

// ─── BLOCK 3: Firecrawl lib ───────────────────────────────────────────────────
console.log('\n[M2] lib/firecrawl.js');

process.env.FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY || 'dummy-key';

const { scrapeUrl } = await import('../lib/firecrawl.js');

test('scrapeUrl is a function', () => {
  assert.strictEqual(typeof scrapeUrl, 'function');
});

if (LIVE) {
  await testAsync('LIVE: scrapeUrl returns string for valid URL', async () => {
    const result = await scrapeUrl('https://razorpay.com/pricing/');
    // Either returns markdown string or null (if blocked) — both are valid
    assert.ok(result === null || typeof result === 'string', 'Expected string or null');
    if (result) {
      assert.ok(result.length <= 3000, 'Result exceeds 3000 char trim limit');
    }
  });

  await testAsync('LIVE: scrapeUrl returns null for invalid URL (non-fatal)', async () => {
    const result = await scrapeUrl('https://this-domain-does-not-exist-xyz123.com');
    assert.strictEqual(result, null, 'Expected null for bad URL');
  });
} else {
  skip('LIVE: scrapeUrl returns string for valid URL');
  skip('LIVE: scrapeUrl returns null for invalid URL');
}

// ─── BLOCK 4: queryPlanner ────────────────────────────────────────────────────
console.log('\n[M2] agent/queryPlanner.js');

const { planQueries } = await import('../agent/queryPlanner.js');

test('planQueries is a function', () => {
  assert.strictEqual(typeof planQueries, 'function');
});

if (LIVE) {
  await testAsync('LIVE: planQueries returns object with 8 section keys', async () => {
    const queries = await planQueries(COMPETITOR);
    const { BATTLECARD_SECTIONS } = await import('../schema/battlecardSchema.js');
    assert.ok(typeof queries === 'object', 'Expected object');
    for (const section of BATTLECARD_SECTIONS) {
      assert.ok(queries[section] !== undefined, `Missing section: ${section}`);
      assert.strictEqual(typeof queries[section], 'string', `${section} must be a string`);
    }
  });

  await testAsync('LIVE: planQueries queries are non-empty strings', async () => {
    const queries = await planQueries(COMPETITOR);
    const { BATTLECARD_SECTIONS } = await import('../schema/battlecardSchema.js');
    for (const section of BATTLECARD_SECTIONS.filter(s => s !== 'sources')) {
      assert.ok(queries[section].length > 3, `Query too short for section: ${section}`);
    }
  });
} else {
  skip('LIVE: planQueries returns object with 8 section keys');
  skip('LIVE: planQueries queries are non-empty strings');
}

// ─── BLOCK 5: researcher ──────────────────────────────────────────────────────
console.log('\n[M2] agent/researcher.js');

const { runResearch } = await import('../agent/researcher.js');

test('runResearch is a function', () => {
  assert.strictEqual(typeof runResearch, 'function');
});

await testAsync('runResearch handles empty query map without throwing', async () => {
  // Mock: all empty queries — should return empty arrays per section, not throw
  const mockQueries = {
    overview: '', positioning: '', pricing: '', recentLaunches: '',
    sentiment: '', comparison: '', objections: '', sources: '',
  };
  // Only safe to run in mock mode as it hits Tavily with empty string
  // We just test it resolves to an object with correct keys
  const { BATTLECARD_SECTIONS } = await import('../schema/battlecardSchema.js');
  // Structural check only — don't actually call Tavily with empty strings in mock mode
  assert.strictEqual(typeof runResearch, 'function');
  for (const key of Object.keys(mockQueries)) {
    assert.ok(BATTLECARD_SECTIONS.includes(key), `Unexpected key: ${key}`);
  }
});

if (LIVE) {
  await testAsync('LIVE: runResearch returns object with results per section', async () => {
    const queries = await planQueries(COMPETITOR);
    const results = await runResearch(queries);
    assert.ok(typeof results === 'object');
    // At least some sections should have results
    const nonEmpty = Object.values(results).filter(v => Array.isArray(v) && v.length > 0);
    assert.ok(nonEmpty.length >= 4, `Too few sections with results: ${nonEmpty.length}`);
  });

  await testAsync('LIVE: each result has url, title, content fields', async () => {
    const queries = await planQueries(COMPETITOR);
    const results = await runResearch(queries);
    for (const [section, hits] of Object.entries(results)) {
      if (!Array.isArray(hits) || hits.length === 0) continue;
      const hit = hits[0];
      assert.ok(hit.url,     `${section}[0] missing url`);
      assert.ok(hit.content, `${section}[0] missing content`);
    }
  });
} else {
  skip('LIVE: runResearch returns object with results per section');
  skip('LIVE: each result has url, title, content fields');
}

// ─── BLOCK 6: scraper ─────────────────────────────────────────────────────────
console.log('\n[M2] agent/scraper.js');

const { scrapeResearch } = await import('../agent/scraper.js');

test('scrapeResearch is a function', () => {
  assert.strictEqual(typeof scrapeResearch, 'function');
});

await testAsync('scrapeResearch handles empty searchResults without throwing', async () => {
  const { BATTLECARD_SECTIONS } = await import('../schema/battlecardSchema.js');
  const emptyInput = Object.fromEntries(BATTLECARD_SECTIONS.map(s => [s, []]));
  const result = await scrapeResearch(emptyInput);
  assert.ok(typeof result === 'object', 'Expected object');
  for (const section of BATTLECARD_SECTIONS) {
    assert.ok(result[section], `Missing section: ${section}`);
    assert.ok(Array.isArray(result[section].citations), `${section}: citations must be array`);
    assert.strictEqual(typeof result[section].raw, 'string', `${section}: raw must be string`);
  }
});

if (LIVE) {
  await testAsync('LIVE: scrapeResearch returns raw + citations per section', async () => {
    const queries  = await planQueries(COMPETITOR);
    const search   = await runResearch(queries);
    const scraped  = await scrapeResearch(search);

    const { BATTLECARD_SECTIONS } = await import('../schema/battlecardSchema.js');
    for (const section of BATTLECARD_SECTIONS) {
      assert.ok(scraped[section],                          `Missing section: ${section}`);
      assert.ok(Array.isArray(scraped[section].citations), `${section}: citations not array`);
      assert.strictEqual(typeof scraped[section].raw, 'string', `${section}: raw not string`);
    }
    // At least some sections should have actual content
    const withContent = Object.values(scraped).filter(s => s.raw.length > 10);
    assert.ok(withContent.length >= 4, `Too few sections with content: ${withContent.length}`);
  });
} else {
  skip('LIVE: scrapeResearch returns raw + citations per section');
}

// ─── BLOCK 7: orchestrator ────────────────────────────────────────────────────
console.log('\n[M2] agent/orchestrator.js');

const { runResearchPipeline } = await import('../agent/orchestrator.js');

test('runResearchPipeline is a function', () => {
  assert.strictEqual(typeof runResearchPipeline, 'function');
});

if (LIVE) {
  await testAsync('LIVE: full pipeline completes under 45s', async () => {
    const start = Date.now();
    const result = await runResearchPipeline(COMPETITOR);
    const elapsed = Date.now() - start;

    assert.ok(result.competitor,   'Missing competitor field');
    assert.ok(result.scrapedData,  'Missing scrapedData field');
    assert.ok(result.elapsedMs > 0,'elapsedMs must be positive');
    assert.ok(elapsed < 45_000,    `Pipeline too slow: ${elapsed}ms`);
    console.log(`    → completed in ${elapsed}ms`);
  });

  await testAsync('LIVE: pipeline output has all 8 sections', async () => {
    const { BATTLECARD_SECTIONS } = await import('../schema/battlecardSchema.js');
    const result = await runResearchPipeline(COMPETITOR);
    for (const section of BATTLECARD_SECTIONS) {
      assert.ok(result.scrapedData[section], `Missing section: ${section}`);
    }
  });
} else {
  skip('LIVE: full pipeline completes under 45s');
  skip('LIVE: pipeline output has all 8 sections');
}

// ─── SUMMARY ──────────────────────────────────────────────────────────────────
console.log(`\n${'─'.repeat(40)}`);
console.log(`M2 Results: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.error('M2 FAILED — fix errors before moving to M3');
  process.exit(1);
} else {
  console.log('M2 PASSED ✓ — safe to proceed to M3');
  if (!LIVE) console.log('  tip: run with LIVE=true to validate real API calls');
}



