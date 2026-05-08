  /*import { flashModel, generate } from '../lib/gemini.js';
import { BATTLECARD_SECTIONS } from '../schema/battlecardSchema.js'; */

/**
 * Given a competitor name, returns an object:
 * { overview: "query string", positioning: "...", ... }
 * One targeted search query per battlecard section.
 */
 /* export async function planQueries(competitorName) {
  const prompt = `
You are a competitive intelligence analyst.
Generate one focused web search query per section to research the fintech/BFSI company: "${competitorName}".

Sections and what each query must target:
- overview: company background, founding, HQ, funding, revenue
- positioning: product features, ICP, value proposition, differentiators
- pricing: pricing page, plans, tiers, cost
- recentLaunches: product launches, partnerships, news in last 90 days
- sentiment: customer reviews G2 Capterra Reddit complaints praise
- comparison: competitor comparison vs alternatives
- objections: common complaints, weaknesses, why customers leave
- sources: (skip — set to empty string)

Respond ONLY with a valid JSON object with these exact keys: ${BATTLECARD_SECTIONS.join(', ')}.
No explanation. No markdown. Raw JSON only.

Example format:
{"overview":"Stripe fintech company overview funding HQ","positioning":"Stripe product features value proposition ICP","pricing":"Stripe pricing plans tiers cost","recentLaunches":"Stripe product launches news 2024 2025","sentiment":"Stripe reviews G2 Capterra Reddit customer complaints","comparison":"Stripe vs competitors alternatives comparison","objections":"Stripe weaknesses common complaints customer churn","sources":""}
`;

  const raw = await generate(flashModel, prompt);

  try {
    // Strip markdown fences if model wraps output
    const clean = raw.replace(/```json|```/g, '').trim();
    const queries = JSON.parse(clean);

    // Ensure all sections present — fallback to generic query
    for (const section of BATTLECARD_SECTIONS) {
      if (!queries[section]) {
        queries[section] = `${competitorName} ${section}`;
      }
    }

    console.log('[queryPlanner] queries generated for:', competitorName);
    return queries;
  } catch (err) {
    console.warn('[queryPlanner] JSON parse failed, using fallbacks');
    // Full fallback — one generic query per section
    return Object.fromEntries(
      BATTLECARD_SECTIONS.map((s) => [s, `${competitorName} ${s}`])
    );
  }
}  */



  export function planQueries(competitor) {
  return {
    overview: `${competitor} company founding revenue headquarters market segment`,
    positioning: `${competitor} product features ICP value proposition differentiators`,
    pricing: `${competitor} pricing plans tiers cost freemium enterprise`,
    recentLaunches: `${competitor} new features product launches partnerships funding 2024 2025`,
    customer_sentiment: `${competitor} reviews G2 Capterra Reddit complaints praise`,
    our_vs_them: `${competitor} vs competitors alternative comparison`,
    objection_handlers: `${competitor} why not choose disadvantages problems`,
    citations: `${competitor} official website news announcements`,
  };
}
