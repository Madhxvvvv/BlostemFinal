import { useState } from "react";
import { generateBattlecard } from "./api/generate";
import SearchBar from "./components/SearchBar";
import Timer from "./components/Timer";
import StatusBar from "./components/StatusBar";
import BattlecardView from "./components/BattlecardView";
import DownloadButton from "./components/DownloadButton";
import { IconBolt, IconAlert, IconDatabase, IconLink, IconSearch } from "./components/Icons";

export default function App() {
  const [state, setState] = useState("idle");
  const [competitor, setCompetitor] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [runId, setRunId] = useState(0);

  async function handleSubmit(name) {
    const startedAt = Date.now();
    setCompetitor(name);
    setState("loading");
    setData(null);
    setError("");
    setRunId((k) => k + 1);
    try {
      const res = await generateBattlecard(name);
      setElapsedMs(Date.now() - startedAt);
      setData(res.data);
      setState("done");
    } catch (e) {
      setElapsedMs(Date.now() - startedAt);
      setError(e.response?.data?.error || e.message || "Something went wrong.");
      setState("error");
    }
  }

  function reset() {
    setState("idle");
    setData(null);
    setError("");
    setCompetitor("");
  }

  const loading = state === "loading";

  return (
    <div className="app">
      <div className="ambient" aria-hidden="true">
        <span className="glow glow-a" />
        <span className="glow glow-b" />
        <span className="grid" />
      </div>

      <nav className="nav">
        <button className="brand" onClick={reset} type="button">
          <span className="brand-mark">
            <IconBolt width={15} height={15} />
          </span>
          <span className="brand-name">Battlecard</span>
        </button>
        <div className="nav-meta">
          <span className="stack-pill">Groq</span>
          <span className="stack-pill">Tavily</span>
          <span className="stack-pill">Firecrawl</span>
        </div>
      </nav>

      <main className="main">
        {state === "idle" && (
          <section className="hero">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              AI competitive intelligence
            </span>
            <h1>
              Know your competitor
              <br />
              <em>before the call.</em>
            </h1>
            <p className="sub">
              Enter any company. Get a sales-ready battlecard — positioning, pricing,
              customer sentiment and objection handling — researched, cited and
              written in under 60 seconds.
            </p>

            <SearchBar onSubmit={handleSubmit} loading={loading} />

            <ul className="value-row">
              <li>
                <IconSearch width={15} height={15} />
                <strong>8 sections</strong>
                <span>Overview to objections</span>
              </li>
              <li>
                <IconBolt width={15} height={15} />
                <strong>&lt; 60 seconds</strong>
                <span>Parallel research pipeline</span>
              </li>
              <li>
                <IconLink width={15} height={15} />
                <strong>Fully cited</strong>
                <span>Every claim links to a source</span>
              </li>
            </ul>
          </section>
        )}

        {loading && (
          <section className="run-panel">
            <div className="run-head">
              <div>
                <span className="run-label">Building battlecard</span>
                <h2>{competitor}</h2>
              </div>
              <Timer key={runId} running className="timer timer-lg" />
            </div>
            <StatusBar key={runId} competitor={competitor} />
            <div className="skeletons" aria-hidden="true">
              {Array.from({ length: 4 }, (_, i) => (
                <div className="skeleton" key={i} style={{ "--i": i }}>
                  <span className="sk-line sk-title" />
                  <span className="sk-line" />
                  <span className="sk-line sk-short" />
                </div>
              ))}
            </div>
          </section>
        )}

        {state === "error" && (
          <section className="error-card">
            <span className="error-icon">
              <IconAlert width={20} height={20} />
            </span>
            <h2>Couldn’t generate that battlecard</h2>
            <p>{error}</p>
            <div className="error-actions">
              <button className="btn-primary" onClick={() => handleSubmit(competitor)}>
                Try again
              </button>
              <button className="btn-ghost" onClick={reset}>
                New search
              </button>
            </div>
          </section>
        )}

        {state === "done" && data && (
          <section className="result">
            <header className="result-head">
              <div className="result-title">
                <span className="run-label">Battlecard</span>
                <h2>{competitor}</h2>
                <div className="result-tags">
                  {data.cached ? (
                    <span className="tag tag-cache">
                      <IconDatabase width={12} height={12} />
                      Cached
                    </span>
                  ) : (
                    <span className="tag tag-live">
                      <IconBolt width={12} height={12} />
                      Freshly researched
                    </span>
                  )}
                  <span className="tag">
                    Generated in <Timer running={false} elapsedMs={elapsedMs} className="tag-time" />
                  </span>
                </div>
              </div>
              <div className="result-actions">
                <DownloadButton competitor={competitor} />
                <button className="btn-ghost" onClick={reset} type="button">
                  New search
                </button>
              </div>
            </header>

            <BattlecardView data={data} />
          </section>
        )}
      </main>

      <footer className="footer">
        <span>Battlecard — competitive intelligence, automated.</span>
      </footer>
    </div>
  );
}
