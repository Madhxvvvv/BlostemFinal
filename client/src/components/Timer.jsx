import { useState, useEffect } from "react";

// When `running`, the timer ticks from the moment it mounts. When stopped it just
// renders `elapsedMs`, so the final duration survives the switch to the result view.
export default function Timer({ running, elapsedMs = 0, className = "timer" }) {
  const [ms, setMs] = useState(0);

  useEffect(() => {
    if (!running) return;
    const startedAt = Date.now();
    const id = setInterval(() => setMs(Date.now() - startedAt), 100);
    return () => clearInterval(id);
  }, [running]);

  const shown = running ? ms : elapsedMs;
  return <span className={className}>{(shown / 1000).toFixed(1)}s</span>;
}
