import React, { useState } from "react";
import { useT } from "../lib/ctx.js";
import { makeCard } from "../lib/misc.js";

export function ShareImage({ guesses, answer, won, streak }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  if (!guesses.length) return null;
  const run = async () => {
    setBusy(true);
    try {
      const blob = await makeCard({ t, guesses, answer, won, streak });
      const file = new File([blob], "khammen.png", { type: "image/png" });
      const text = `${t.title} ${won ? guesses.length : "X"}/6`;
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text, url: location.origin + location.pathname });
      else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url; link.download = "khammen.png";
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      }
    } catch {}
    setBusy(false);
  };
  return <button className="ghost" onClick={run} disabled={busy}>{t.shareImage}</button>;
}
