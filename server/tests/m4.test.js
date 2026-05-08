import { renderHTML } from '../renderer/htmlRenderer.js';

let passed = 0, failed = 0;

function test(name, fn) {
  try { fn(); console.log(`  ✓ ${name}`); passed++; }
  catch (e) { console.error(`  ✗ ${name}: ${e.message}`); failed++; }
}
async function testAsync(name, fn) {
  try { await fn(); console.log(`  ✓ ${name}`); passed++; }
  catch (e) { console.error(`  ✗ ${name}: ${e.message}`); failed++; }
}

const MOCK = {
  competitor: "Stripe",
  overview: { name: "Stripe", founded: "2010", hq: "San Francisco", market_segment: "Payments", revenue_or_aum: "$14B valuation" },
  core_product: { icp: "Developer-first SaaS", value_prop: "Easy payment APIs", differentiators: ["Great DX", "Global reach"] },
  pricing: { tiers: [{ name: "Standard", price: "2.9% + 30¢", description: "Per transaction" }], notes: "" },
  recent_launches: [{ date: "2024-01", description: "Stripe Tax GA" }],
  customer_sentiment: { praise: ["Easy integration"], complaints: ["Support slow"] },
  our_vs_them: [{ feature: "Pricing", them: "2.9%+30¢", us: "TBD" }],
  objection_handlers: [{ objection: "Too expensive", rebuttal: "Better ROI long term" }],
  citations: [{ url: "https://stripe.com", snippet: "Stripe is a payment processor" }],
};

console.log('\n── M4 Mock Tests ──');

test('renderHTML returns string', () => { if (typeof renderHTML(MOCK) !== 'string') throw new Error(); });
test('renderHTML contains competitor name', () => { if (!renderHTML(MOCK).includes('Stripe')) throw new Error(); });
test('renderHTML contains DOCTYPE', () => { if (!renderHTML(MOCK).startsWith('<!DOCTYPE html>')) throw new Error(); });
test('renderHTML contains CSS', () => { if (!renderHTML(MOCK).includes('<style>')) throw new Error(); });
test('renderHTML renders overview section', () => { if (!renderHTML(MOCK).includes('San Francisco')) throw new Error(); });
test('renderHTML renders pricing table', () => { if (!renderHTML(MOCK).includes('2.9%')) throw new Error(); });
test('renderHTML renders objections', () => { if (!renderHTML(MOCK).includes('Too expensive')) throw new Error(); });
test('renderHTML renders sentiment praise', () => { if (!renderHTML(MOCK).includes('Easy integration')) throw new Error(); });
test('renderHTML renders vs table', () => { if (!renderHTML(MOCK).includes('Pricing')) throw new Error(); });
test('renderHTML renders citations', () => { if (!renderHTML(MOCK).includes('stripe.com')) throw new Error(); });
test('XSS: escapes <script> in competitor name', () => {
  const html = renderHTML({ ...MOCK, competitor: '<script>alert(1)</script>' });
  if (html.includes('<script>alert(1)</script>')) throw new Error('XSS not escaped');
  if (!html.includes('&lt;script&gt;')) throw new Error('Expected escaped form');
});
test('renderHTML handles empty launches', () => {
  if (!renderHTML({ ...MOCK, recent_launches: [] }).includes('No recent launches')) throw new Error();
});
test('renderHTML handles empty citations', () => {
  renderHTML({ ...MOCK, citations: [] });
});

if (process.env.LIVE) {
  const { renderPDF, closeBrowser } = await import('../renderer/pdfRenderer.js');

  console.log('\n── M4 Live Tests ──');

  await testAsync('renderPDF returns Buffer', async () => {
    const pdf = await renderPDF(renderHTML(MOCK));
    if (!Buffer.isBuffer(pdf)) throw new Error('Not a buffer');
    if (pdf.length < 1000) throw new Error('PDF too small');
  });

  await testAsync('PDF starts with %PDF header', async () => {
    const pdf = await renderPDF(renderHTML(MOCK));
    if (pdf.slice(0, 4).toString() !== '%PDF') throw new Error('Not a PDF');
  });

  await closeBrowser();
}

console.log(`\nM4 Results: ${passed} passed, ${failed} failed`);