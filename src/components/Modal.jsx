import React, { useEffect } from "react";
import { useT } from "../lib/ctx.js";

export function Modal({ onClose, children, cls = "" }) {
  const t = useT();
  useEffect(() => {
    const onKey = e => { if (e.key === "Escape") onClose(); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className={`overlay ${cls}`} dir={t.dir} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true">
        <button className="x" onClick={onClose} aria-label={t.close}>✕</button>
        {children}
      </div>
    </div>
  );
}
