import { useState } from "react";

export default function SearchBar({ onSubmit, loading }) {
  const [val, setVal] = useState("");
  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Enter competitor name (e.g. Razorpay)"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && !loading && val.trim() && onSubmit(val.trim())}
        disabled={loading}
      />
      <button
        onClick={() => val.trim() && onSubmit(val.trim())}
        disabled={loading || !val.trim()}
      >
        {loading ? "Generating…" : "Generate →"}
      </button>
    </div>
  );
}