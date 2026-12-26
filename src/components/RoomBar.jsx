import React, { useState } from "react";
import { useT } from "../lib/ctx.js";

export function RoomBar({ link, onLeave }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); } catch {} };
  return (
    <div className="bar">
      <button onClick={copy}>{copied ? t.didCopy : t.copyLink}</button>
      <button onClick={onLeave}>{t.leaveRoom}</button>
    </div>
  );
}
