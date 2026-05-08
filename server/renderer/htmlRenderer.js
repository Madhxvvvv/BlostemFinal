import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CSS = readFileSync(join(__dirname, 'battlecard.css'), 'utf8');

function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderOverview(d = {}) {
  const rows = [
    ['Founded', d.founded],
    ['HQ', d.hq],
    ['Segment', d.market_segment],
    ['Revenue / AUM', d.revenue_or_aum],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `<div class="kv"><span class="k">${esc(k)}</span><span>${esc(v)}</span></div>`)
    .join('');
  return section('Competitor Overview', rows);
}

function renderProduct(d = {}) {
  const html = `
    ${d.icp ? `<div class="kv"><span class="k">ICP</span><span>${esc(d.icp)}</span></div>` : ''}
    ${d.value_prop ? `<p><strong>Value Prop:</strong> ${esc(d.value_prop)}</p>` : ''}
    ${d.differentiators?.length ? `<p><strong>Differentiators:</strong> ${esc(d.differentiators.join(', '))}</p>` : ''}
  `;
  return section('Core Product &amp; Positioning', html);
}

function renderPricing(d = {}) {
  const rows = (d.tiers || [])
    .map((t) => `<tr><td>${esc(t.name)}</td><td>${esc(t.price)}</td><td>${esc(t.description)}</td></tr>`)
    .join('');
  const table = rows
    ? `<table><tr><th>Tier</th><th>Price</th><th>Notes</th></tr>${rows}</table>`
    : `<p>${esc(d.notes || 'Not publicly disclosed')}</p>`;
  return section('Pricing Posture', table);
}

function renderLaunches(items = []) {
  if (!items.length) return section('Recent Launches (90d)', '<p>No recent launches found.</p>');
  const html = items
    .map((i) => `<div class="kv"><span class="k">${esc(i.date || '')}</span><span>${esc(i.description)}</span></div>`)
    .join('');
  return section('Recent Launches (90d)', html);
}

function renderSentiment(d = {}) {
  const praiseItems = (d.praise || []).map((p) => `<li>${esc(p)}</li>`).join('');
  const complaintItems = (d.complaints || []).map((c) => `<li>${esc(c)}</li>`).join('');
  const html = `
    <div class="sentiment-grid">
      <div class="praise"><strong>👍 Praise</strong><ul>${praiseItems}</ul></div>
      <div class="complaints"><strong>👎 Complaints</strong><ul>${complaintItems}</ul></div>
    </div>`;
  return section('Customer Sentiment', html);
}

function renderVsTable(rows = []) {
  const rowsHtml = rows
    .map((r) => `<tr><td><strong>${esc(r.feature)}</strong></td><td>${esc(r.them)}</td><td>${esc(r.us)}</td></tr>`)
    .join('');
  const table = `<table><tr><th>Feature</th><th>Them</th><th>Us</th></tr>${rowsHtml}</table>`;
  return section('Our Positioning vs Theirs', table, true);
}

function renderObjections(items = []) {
  const html = items
    .map((o) => `
      <div class="objection">
        <div class="q">❓ ${esc(o.objection)}</div>
        <div class="a">✅ ${esc(o.rebuttal)}</div>
      </div>`)
    .join('');
  return section('Objection Handlers', html, true);
}

function renderSources(citations = []) {
  const items = citations
    .slice(0, 10)
    .map((c) => `<li><a href="${esc(c.url)}" target="_blank">${esc(c.url)}</a> — ${esc(c.snippet?.slice(0, 80))}…</li>`)
    .join('');
  return section('Sources', `<ul class="sources">${items}</ul>`, true);
}

function section(title, content, fullWidth = false) {
  return `
    <div class="bc-section${fullWidth ? ' full-width' : ''}">
      <h2>${title}</h2>
      <div class="content">${content}</div>
    </div>`;
}

export function renderHTML(data) {
  const competitor = esc(data.competitor || data.overview?.name || 'Competitor');
  const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${competitor} — Battlecard</title>
  <style>${CSS}</style>
</head>
<body>
<div class="battlecard">
  <div class="bc-header">
    <h1>${competitor} Battlecard</h1>
    <span class="meta">Generated ${date}</span>
  </div>
  <div class="bc-grid">
    ${renderOverview(data.overview)}
    ${renderProduct(data.core_product)}
    ${renderPricing(data.pricing)}
    ${renderLaunches(data.recent_launches)}
    ${renderSentiment(data.customer_sentiment)}
    ${renderVsTable(data.our_vs_them)}
    ${renderObjections(data.objection_handlers)}
    ${renderSources(data.citations)}
  </div>
</div>
</body>
</html>`;
}