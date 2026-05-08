import { useState } from "react";
import { generateBattlecard } from "./api/generate";
import SearchBar from "./components/SearchBar";
import Timer from "./components/Timer";
import StatusBar from "./components/StatusBar";
import BattlecardView from "./components/BattlecardView";
import DownloadButton from "./components/DownloadButton";

export default function App() {
  const [state, setState] = useState("idle");
  const [competitor, setCompetitor] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [timerKey, setTimerKey] = useState(0);

  async function handleSubmit(name) {
    setCompetitor(name);
    setState("loading");
    setData(null);
    setError("");
    setTimerKey((k) => k + 1);
    try {
      const res = await generateBattlecard(name);
      setData(res.data);
      setState("done");
    } catch (e) {
      setError(e.response?.data?.error || e.message || "Unknown error");
      setState("error");
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">⚔️ Battlecard</div>
        <p className="tagline">Competitive intelligence in under 60 seconds</p>
      </header>

      <main className="app-main">
        <SearchBar onSubmit={handleSubmit} loading={state === "loading"} />

        {state === "loading" && (
          <div className="loading-block">
            <Timer key={timerKey} running={state === "loading"} />
            <StatusBar competitor={competitor} />
          </div>
        )}

        {state === "error" && (
          <div className="error-banner">❌ {error}</div>
        )}

        {state === "done" && data && (
          <div className="result-block">
            <div className="result-meta">
              <Timer key={timerKey} running={false} />
              <DownloadButton competitor={competitor} />
            </div>
            <BattlecardView data={data} />
          </div>
        )}
      </main>
    </div>
  );
}