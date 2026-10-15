import { useEffect, useState } from "react";
import { getStreamUrl } from "../api/generate";
import { IconCheck } from "./Icons";

const STAGES = [
  { key: "cache", label: "Checking cache", hint: "Looking for a recent battlecard" },
  { key: "plan", label: "Planning research", hint: "Building targeted search queries" },
  { key: "research", label: "Searching the web", hint: "Querying sources in parallel" },
  { key: "scrape", label: "Reading sources", hint: "Extracting page content" },
  { key: "synthesize", label: "Synthesizing", hint: "Groq is writing the battlecard" },
  { key: "save", label: "Saving", hint: "Caching the result" },
];

export default function StatusBar({ competitor }) {
  const [stage, setStage] = useState("cache");

  useEffect(() => {
    if (!competitor) return;
    // The POST request delivers the data; this stream only reports live progress.
    // Both share a single server-side pipeline run.
    const es = new EventSource(getStreamUrl(competitor));
    es.onmessage = (e) => {
      const d = JSON.parse(e.data);
      if (d.stage) setStage(d.stage);
      if (d.stage === "complete" || d.stage === "error") es.close();
    };
    es.onerror = () => es.close();
    return () => es.close();
  }, [competitor]);

  const finished = stage === "complete";
  const activeIndex = finished
    ? STAGES.length
    : Math.max(0, STAGES.findIndex((s) => s.key === stage));
  const pct = Math.round((activeIndex / STAGES.length) * 100);

  return (
    <div className="status">
      <div className="progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-fill" style={{ width: `${Math.max(pct, 6)}%` }} />
      </div>

      <ol className="steps" aria-live="polite">
        {STAGES.map((s, i) => {
          const state = i < activeIndex ? "done" : i === activeIndex ? "active" : "todo";
          return (
            <li key={s.key} className={`step step-${state}`}>
              <span className="step-marker">
                {state === "done" ? (
                  <IconCheck width={12} height={12} />
                ) : state === "active" ? (
                  <span className="spinner" />
                ) : (
                  <span className="step-dot" />
                )}
              </span>
              <span className="step-text">
                <span className="step-label">{s.label}</span>
                <span className="step-hint">{s.hint}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
