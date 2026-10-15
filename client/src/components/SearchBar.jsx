import { useState } from "react";
import { IconSearch, IconArrowRight } from "./Icons";

const EXAMPLES = ["Razorpay", "Stripe", "Notion", "Figma", "Zoho"];

export default function SearchBar({ onSubmit, loading }) {
  const [val, setVal] = useState("");
  const canSubmit = !loading && val.trim().length > 0;

  function submit(name) {
    const clean = (name ?? val).trim();
    if (!clean || loading) return;
    setVal(clean);
    onSubmit(clean);
  }

  return (
    <div className="search">
      <form
        className="search-bar"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <span className="search-icon">
          <IconSearch width={18} height={18} />
        </span>
        <input
          type="text"
          aria-label="Competitor name"
          placeholder="Enter a competitor…"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          disabled={loading}
          autoFocus
          spellCheck="false"
          autoComplete="off"
        />
        <button type="submit" className="btn-primary" disabled={!canSubmit}>
          {loading ? (
            <>
              <span className="spinner" />
              Generating
            </>
          ) : (
            <>
              Generate
              <IconArrowRight width={16} height={16} />
            </>
          )}
        </button>
      </form>

      <div className="examples">
        <span className="examples-label">Try</span>
        {EXAMPLES.map((name) => (
          <button
            key={name}
            type="button"
            className="chip"
            disabled={loading}
            onClick={() => submit(name)}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
