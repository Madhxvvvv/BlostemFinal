import {
  IconBuilding,
  IconTarget,
  IconTag,
  IconRocket,
  IconPulse,
  IconSwords,
  IconShield,
  IconLink,
  IconThumbUp,
  IconThumbDown,
} from "./Icons";

function domainOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function BattlecardView({ data }) {
  if (!data) return null;
  const {
    overview = {},
    core_product = {},
    pricing = {},
    recent_launches = [],
    customer_sentiment = {},
    our_vs_them = [],
    objection_handlers = [],
    citations = [],
  } = data;

  const facts = [
    ["Founded", overview.founded],
    ["Headquarters", overview.hq],
    ["Segment", overview.market_segment],
    ["Revenue / AUM", overview.revenue_or_aum],
  ].filter(([, v]) => v);

  const praise = customer_sentiment.praise?.filter(Boolean) ?? [];
  const complaints = customer_sentiment.complaints?.filter(Boolean) ?? [];

  let i = 0;
  const step = () => ({ "--i": i++ });

  return (
    <div className="battlecard-ui bc-grid">
      <Section title="Overview" icon={IconBuilding} style={step()}>
        {facts.length ? (
          <dl className="facts">
            {facts.map(([k, v]) => (
              <div className="fact" key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <Empty>No company details found.</Empty>
        )}
      </Section>

      <Section title="Product & Positioning" icon={IconTarget} style={step()}>
        {core_product.value_prop && <p className="lead">{core_product.value_prop}</p>}
        {core_product.icp && (
          <div className="inline-fact">
            <span>Ideal customer</span>
            {core_product.icp}
          </div>
        )}
        {core_product.differentiators?.length > 0 && (
          <ul className="bullets">
            {core_product.differentiators.filter(Boolean).map((d, k) => (
              <li key={k}>{d}</li>
            ))}
          </ul>
        )}
        {!core_product.value_prop && !core_product.differentiators?.length && (
          <Empty>No positioning data found.</Empty>
        )}
      </Section>

      <Section title="Pricing" icon={IconTag} style={step()}>
        {pricing.tiers?.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tier</th>
                  <th>Price</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {pricing.tiers.map((t, k) => (
                  <tr key={k}>
                    <td className="cell-strong">{t.name}</td>
                    <td className="cell-price">{t.price}</td>
                    <td>{t.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>{pricing.notes || "Pricing is not publicly disclosed."}</Empty>
        )}
        {pricing.tiers?.length > 0 && pricing.notes && (
          <p className="note">{pricing.notes}</p>
        )}
      </Section>

      <Section title="Recent Launches" icon={IconRocket} badge="90 days" style={step()}>
        {recent_launches.length ? (
          <ul className="timeline">
            {recent_launches.map((l, k) => (
              <li key={k}>
                {l.date && <time>{l.date}</time>}
                <p>{l.description}</p>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No launches found in the last 90 days.</Empty>
        )}
      </Section>

      <Section title="Customer Sentiment" icon={IconPulse} span={2} style={step()}>
        <div className="sentiment">
          <div className="sentiment-col sentiment-good">
            <h3>
              <IconThumbUp width={14} height={14} />
              What they love
              <span className="count">{praise.length}</span>
            </h3>
            {praise.length ? (
              <ul>
                {praise.map((p, k) => (
                  <li key={k}>{p}</li>
                ))}
              </ul>
            ) : (
              <Empty>No praise captured.</Empty>
            )}
          </div>
          <div className="sentiment-col sentiment-bad">
            <h3>
              <IconThumbDown width={14} height={14} />
              What they complain about
              <span className="count">{complaints.length}</span>
            </h3>
            {complaints.length ? (
              <ul>
                {complaints.map((c, k) => (
                  <li key={k}>{c}</li>
                ))}
              </ul>
            ) : (
              <Empty>No complaints captured.</Empty>
            )}
          </div>
        </div>
      </Section>

      <Section title="Us vs Them" icon={IconSwords} span={2} style={step()}>
        {our_vs_them.length ? (
          <div className="table-wrap">
            <table className="versus">
              <thead>
                <tr>
                  <th>Capability</th>
                  <th>Them</th>
                  <th className="col-us">Us</th>
                </tr>
              </thead>
              <tbody>
                {our_vs_them.map((r, k) => (
                  <tr key={k}>
                    <td className="cell-strong">{r.feature}</td>
                    <td>{r.them}</td>
                    <td className="col-us">{r.us}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No comparison data available.</Empty>
        )}
      </Section>

      <Section title="Objection Handlers" icon={IconShield} span={2} style={step()}>
        {objection_handlers.length ? (
          <div className="objections">
            {objection_handlers.map((o, k) => (
              <div className="objection" key={k}>
                <p className="obj-q">{o.objection}</p>
                <p className="obj-a">{o.rebuttal}</p>
              </div>
            ))}
          </div>
        ) : (
          <Empty>No objections captured.</Empty>
        )}
      </Section>

      <Section
        title="Sources"
        icon={IconLink}
        span={2}
        badge={citations.length ? `${citations.length} cited` : null}
        style={step()}
      >
        {citations.length ? (
          <ol className="sources">
            {citations.slice(0, 8).map((c, k) => (
              <li key={k}>
                <a href={c.url} target="_blank" rel="noreferrer">
                  {domainOf(c.url)}
                </a>
                {c.snippet && <span className="src-snippet">{c.snippet.slice(0, 120)}…</span>}
              </li>
            ))}
          </ol>
        ) : (
          <Empty>No sources recorded.</Empty>
        )}
      </Section>
    </div>
  );
}

function Section({ title, icon: Icon, children, span = 1, badge, style }) {
  return (
    <section className={`bc-section span-${span}`} style={style}>
      <header>
        <span className="sec-icon">
          <Icon width={15} height={15} />
        </span>
        <h2>{title}</h2>
        {badge && <span className="sec-badge">{badge}</span>}
      </header>
      <div className="content">{children}</div>
    </section>
  );
}

function Empty({ children }) {
  return <p className="empty">{children}</p>;
}
