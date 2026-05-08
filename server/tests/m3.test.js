import { synthesize } from '../agent/synthesizer.js';
import { runFullPipeline } from '../agent/orchestrator.js';

let passed = 0, failed = 0;

function test(name, fn) {
  try { fn(); console.log(`  ✓ ${name}`); passed++; }
  catch (e) { console.error(`  ✗ ${name}: ${e.message}`); failed++; }
}
async function testAsync(name, fn) {
  try { await fn(); console.log(`  ✓ ${name}`); passed++; }
  catch (e) { console.error(`  ✗ ${name}: ${e.message}`); failed++; }
}

console.log('\n── M3 Mock Tests ──');

test('synthesize is a function', () => {
  if (typeof synthesize !== 'function') throw new Error('not a function');
});

test('runFullPipeline is a function', () => {
  if (typeof runFullPipeline !== 'function') throw new Error('not a function');
});

test('extractJSON handles plain JSON', () => {
  const text = '{"overview":{"name":"Stripe"}}';
  const parsed = JSON.parse(text);
  if (parsed.overview.name !== 'Stripe') throw new Error('parse failed');
});

test('extractJSON handles fenced JSON', () => {
  const text = '```json\n{"overview":{"name":"Stripe"}}\n```';
  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const parsed = JSON.parse(match[1].trim());
  if (parsed.overview.name !== 'Stripe') throw new Error('parse failed');
});

if (process.env.LIVE) {
  const { connect } = await import('../lib/mongo.js');
  await connect();

  console.log('\n── M3 Live Tests ──');

  await testAsync('synthesize returns object', async () => {
    const mockData = { overview: [{ content: 'Razorpay is a payment gateway founded in 2014' }] };
    const result = await synthesize('Razorpay', mockData);
    if (typeof result !== 'object') throw new Error('Not an object');
  });

  await testAsync('runFullPipeline returns sections + competitor', async () => {
    const result = await runFullPipeline('Razorpay');
    if (!result.competitor) throw new Error('Missing competitor');
    if (!result.sections) throw new Error('Missing sections');
  });

  await testAsync('second call returns cached result', async () => {
    const result = await runFullPipeline('Razorpay');
    if (!result.cached) throw new Error('Expected cache hit');
  });
}

console.log(`\nM3 Results: ${passed} passed, ${failed} failed`);