/**
 * battlecardSchema.js
 * Single source of truth for the battlecard shape.
 * Passed verbatim to the LLM in M3 as the target output structure.
 * Every other module imports from here — never redefine this shape elsewhere.
 */

export const BATTLECARD_SECTIONS = [
  'overview',
  'positioning',
  'pricing',
  'recentLaunches',
  'sentiment',
  'comparison',
  'objections',
  'sources',
];

/**
 * The schema shape each LLM response must conform to.
 * content  — the synthesized text for that section
 * citations — array of { url, snippet } objects from scraped sources
 */
export const battlecardSchema = {
  overview: {
    label: 'Competitor Overview',
    description: 'Founding year, HQ, market segment, AUM or revenue if public, headcount estimate.',
    content: '',
    citations: [],
  },
  positioning: {
    label: 'Core Product & Positioning',
    description: 'ICP, primary value prop, key differentiators, brand tone.',
    content: '',
    citations: [],
  },
  pricing: {
    label: 'Pricing Posture',
    description: 'Known tiers, freemium/enterprise signals, pricing page signals. If unavailable write: Not publicly disclosed.',
    content: '',
    citations: [],
  },
  recentLaunches: {
    label: 'Recent Launches',
    description: 'Product drops, partnerships, funding rounds, hires in last 90 days.',
    content: '',
    citations: [],
  },
  sentiment: {
    label: 'Customer Sentiment',
    description: 'Top praise and top complaints from G2, Capterra, Reddit, App Store. Include verbatim themes, not scores.',
    content: '',
    citations: [],
  },
  comparison: {
    label: 'Us vs Them',
    description: 'Three-row comparison table: Feature | Competitor | Us. Focus on where we win.',
    content: '',
    citations: [],
  },
  objections: {
    label: 'Objection Handlers',
    description: 'Three pre-built sales rebuttals for the most common objections a prospect raises about the competitor.',
    content: '',
    citations: [],
  },
  sources: {
    label: 'Sources',
    description: 'All cited URLs with scrape date. Auto-populated from citation arrays above.',
    content: '',
    citations: [],
  },
};

/**
 * Returns a deep-cloned blank battlecard for a given competitor.
 * Use this to initialise every new generation — never mutate the exported schema.
 */
export function createBlankBattlecard(competitorName) {
  return {
    competitor: competitorName,
    generatedAt: null,
    elapsedMs: null,
    sections: JSON.parse(JSON.stringify(battlecardSchema)),
  };
}

/**
 * Minimal prompt-ready description of the schema.
 * Injected into the LLM system prompt in M3.
 */
export function schemaToPromptString() {
  return BATTLECARD_SECTIONS.map((key) => {
    const s = battlecardSchema[key];
    return `[${key}]\nLabel: ${s.label}\nInstruction: ${s.description}`;
  }).join('\n\n');
}