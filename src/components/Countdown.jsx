import React, { useEffect, useState } from "react";
import { useT } from "../lib/ctx.js";

export function Countdown() {
  const t = useT();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const midnight = new Date(now); midnight.setHours(24, 0, 0, 0);
  const left = Math.max(0, Math.floor((midnight - now) / 1000));
  const pad = n => String(n).padStart(2, "0");
  return <p className="countdown">{t.next} <b dir="ltr">{pad(Math.floor(left / 3600))}:{pad(Math.floor(left / 60) % 60)}:{pad(left % 60)}</b></p>;
}
