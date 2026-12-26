import React, { useEffect, useState } from "react";
import { useT } from "../lib/ctx.js";
import { dayNumber } from "../lib/game.js";

export function TodayCard({ streak, best, done, won, tries, freeze, frozen, saved }) {
  const t = useT();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const midnight = new Date(now); midnight.setHours(24, 0, 0, 0);
  const left = Math.max(0, Math.floor((midnight - now) / 1000));
  const pad = n => String(n).padStart(2, "0");
  const state = !done ? t.today.todo : won ? t.today.won.replace("{n}", tries) : t.today.lost;
  return (
    <section className={"today" + (done ? (won ? " won" : " lost") : "")} aria-label={t.daily}>
      <div className="tflame"><span aria-hidden="true">🔥</span><b>{streak}</b><small>{t.today.days}</small></div>
      <div className="tmid"><strong>{state}</strong>
        <small>{t.stats[1]}: {best} · <span title={t.today.freeze} aria-label={`${t.today.freeze}: ${freeze}`}>❄️ {freeze}</span></small>
        {frozen && !done && <small className="fz">{t.today.frozen}</small>}
        {saved && saved.day === dayNumber() && <small className="fz">{t.today.used(saved.n)}</small>}
      </div>
      <div className="tnext"><small>{t.next}</small><b dir="ltr">{pad(Math.floor(left / 3600))}:{pad(Math.floor(left / 60) % 60)}:{pad(left % 60)}</b></div>
    </section>
  );
}
