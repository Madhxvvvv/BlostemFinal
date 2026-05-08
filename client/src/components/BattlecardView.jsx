export default function BattlecardView({ data }) {
  if (!data) return null;
  const { overview = {}, core_product = {}, pricing = {}, recent_launches = [],
          customer_sentiment = {}, our_vs_them = [], objection_handlers = [], citations = [] } = data;

  return (
    <div className="battlecard-ui fade-up">
      <div className="bc-grid">
        <Section title="Overview">
          <KV label="Founded" val={overview.founded} />
          <KV label="HQ" val={overview.hq} />
          <KV label="Segment" val={overview.market_segment} />
          <KV label="Revenue" val={overview.revenue_or_aum} />
        </Section>

        <Section title="Product & Positioning">
          <KV label="ICP" val={core_product.icp} />
          <p>{core_product.value_prop}</p>
          {core_product.differentiators?.map((d, i) => <p key={i}>• {d}</p>)}
        </Section>

        <Section title="Pricing">
          {pricing.tiers?.length ? (
            <table><thead><tr><th>Tier</th><th>Price</th><th>Notes</th></tr></thead>
              <tbody>{pricing.tiers.map((t, i) => (
                <tr key={i}><td>{t.name}</td><td>{t.price}</td><td>{t.description}</td></tr>
              ))}</tbody>
            </table>
          ) : <p>{pricing.notes || "Not publicly disclosed"}</p>}
        </Section>

        <Section title="Recent Launches (90d)">
          {recent_launches.length ? recent_launches.map((l, i) => (
            <KV key={i} label={l.date || ""} val={l.description} />
          )) : <p>No recent launches found.</p>}
        </Section>

        <Section title="Customer Sentiment" full>
          <div className="sentiment-grid">
            <div><strong>👍 Praise</strong><ul>{customer_sentiment.praise?.map((p, i) => <li key={i}>{p}</li>)}</ul></div>
            <div><strong>👎 Complaints</strong><ul>{customer_sentiment.complaints?.map((c, i) => <li key={i}>{c}</li>)}</ul></div>
          </div>
        </Section>

        <Section title="Us vs Them" full>
          <table><thead><tr><th>Feature</th><th>Them</th><th>Us</th></tr></thead>
            <tbody>{our_vs_them.map((r, i) => (
              <tr key={i}><td><strong>{r.feature}</strong></td><td>{r.them}</td><td>{r.us}</td></tr>
            ))}</tbody>
          </table>
        </Section>

        <Section title="Objection Handlers" full>
          {objection_handlers.map((o, i) => (
            <div key={i} className="objection">
              <div className="obj-q">❓ {o.objection}</div>
              <div className="obj-a">✅ {o.rebuttal}</div>
            </div>
          ))}
        </Section>

        <Section title="Sources" full>
          <ul className="source-list">
            {citations.slice(0, 8).map((c, i) => (
              <li key={i}><a href={c.url} target="_blank" rel="noreferrer">{c.url}</a> — {c.snippet?.slice(0, 80)}…</li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children, full }) {
  return (
    <div className={`bc-section${full ? " full" : ""}`}>
      <h2>{title}</h2>
      <div className="content">{children}</div>
    </div>
  );
}

function KV({ label, val }) {
  if (!val) return null;
  return <div className="kv"><span className="k">{label}</span><span>{val}</span></div>;
}
