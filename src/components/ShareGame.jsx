import React, { useState } from "react";
import { useT } from "../lib/ctx.js";

export function ShareGame() {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const url = location.origin + location.pathname;
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: t.title, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); }
    } catch {}
  };
  return <button className="ghost" onClick={share}>{copied ? t.shared : t.share}</button>;
}
