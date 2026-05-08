import { useState, useEffect, useRef } from "react";

export default function Timer({ running }) {
  const [ms, setMs] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    if (running) {
      // setMs(0);
      ref.current = setInterval(() => setMs((m) => m + 100), 100);
    } else {
      clearInterval(ref.current);
    }
    return () => clearInterval(ref.current);
  }, [running]);

  return <span className="timer">{(ms / 1000).toFixed(1)}s</span>;
}