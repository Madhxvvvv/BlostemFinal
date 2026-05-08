import { generate } from '../lib/gemini.js';

function extractJSON(text) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match) return JSON.parse(match[1].trim());
    const braceMatch = text.match(/\{[\s\S]*\}/);
    if (braceMatch) return JSON.parse(braceMatch[0]);
    throw new Error('No valid JSON found in response');
  }
}

export async function synthesize(competitor, scrapedData) {
  const prompt = `You are a competitive intelligence analyst. Generate a battlecard for "${competitor}".

Return ONLY a JSON object with exactly these keys — no markdown, no explanation:

{
  "overview": { "name": "", "founded": "", "hq": "", "market_segment": "", "revenue_or_aum": "" },
  "core_product": { "icp": "", "value_prop": "", "differentiators": [""] },
  "pricing": { "tiers": [{ "name": "", "price": "", "description": "" }], "notes": "" },
  "recent_launches": [{ "date": "", "description": "" }],
  "customer_sentiment": { "praise": [""], "complaints": [""] },
  "our_vs_them": [{ "feature": "", "them": "", "us": "TBD" }],
  "objection_handlers": [{ "objection": "", "rebuttal": "" }],
  "citations": [{ "url": "", "snippet": "" }]
}

RESEARCH DATA:
${JSON.stringify(scrapedData, null, 2).slice(0, 10000)}

Fill every field using the research data above. Return only the JSON object.`;

  const text = await generate(prompt);
  console.log('[synthesizer] raw output:', text.slice(0, 500));
  return extractJSON(text);
}