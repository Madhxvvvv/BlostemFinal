import { useEffect, useState } from "react";
import { getStreamUrl } from "../api/generate";

const LABELS = {
  cache: "Checking cache…",
  research: "Researching the web…",
  synthesize: "Synthesizing with AI…",
  save: "Saving to database…",
  done: "Done!",
};

export default function StatusBar({ competitor }) {
  const [stage, setStage] = useState("cache");

  useEffect(() => {
    if (!competitor) return;
    // StatusBar is decorative — we use POST for data, SSE just for live stage display
    const es = new EventSource(getStreamUrl(competitor));
    es.onmessage = (e) => {
      const d = JSON.parse(e.data);
      if (d.stage) setStage(d.stage);
      if (d.stage === "complete" || d.stage === "error") es.close();
    };
    return () => es.close();
  }, [competitor]);

  return (
    <div className="status-bar">
      <span className="status-dot" />
      {LABELS[stage] || stage}
    </div>
  );
}