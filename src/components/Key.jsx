import React, { memo } from "react";

export const Key = memo(({ k, state, erase, onPress }) => (
  <button className={`${state ?? ""} ${k === "⌫" ? "kdel" : ""}`} aria-label={k === "⌫" ? erase : undefined} onClick={() => onPress(k)}>
    {k === "⌫" ? (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7 6-7z" /><path d="m13 10 4 4m0-4-4 4" />
      </svg>
    ) : k}
  </button>
));
