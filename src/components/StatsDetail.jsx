import { Flag } from "./Flag.jsx";
import { LANGS } from "../i18n/langs.js";
import { useT } from "../lib/ctx.js";
import { dayNumber } from "../lib/game.js";

export function StatsDetail({ ach, stats }) {
  const t = useT();
  const L = t.sd;
  if (!ach.played) return <p className="dim">{L.empty}</p>;
  const wins = ach.dist.slice(0, 6).reduce((x, y) => x + y, 0);
  const max = Math.max(1, ...ach.dist);
  const today = dayNumber();
  const days = Array.from({ length: 14 }, (_, i) => today - 13 + i);
  return (
    <div className="sdetail">
      <dl className="stats">
        <div><dt>{L.rate}</dt><dd>{Math.round((wins / ach.played) * 100)}%</dd></div>
        <div><dt>{L.avg}</dt><dd>{wins ? (ach.tries / wins).toFixed(1) : "–"}</dd></div>
      </dl>
      <h4>{L.dist}</h4>
      <ol className="dist">
        {ach.dist.map((n, i) => (
          <li key={i}>
            <span className="lbl">{i < 6 ? i + 1 : "✕"}</span>
            <span className={i < 6 ? "bar" : "bar lost"} style={{ width: `${Math.max(n ? 8 : 0, (n / max) * 100)}%` }} />
            <b>{n}</b>
          </li>
        ))}
      </ol>
      <h4>{L.langs}</h4>
      <ul className="bylang">
        {Object.entries(ach.byLang).map(([code, v]) => (
          <li key={code}><span><Flag code={code} /> {LANGS[code]?.name}</span><b>{v.w}/{v.p}</b></li>
        ))}
      </ul>
      <h4>{L.last14}</h4>
      <div className="strip" dir="ltr" aria-hidden="true">
        {days.map(d => {
          const v = ach.hist[d];
          return <i key={d} className={v === undefined ? "none" : v ? "win" : "fail"} title={v === undefined ? "" : v ? String(v) : "✕"} />;
        })}
      </div>
      <p className="dim small">{L.note}</p>
    </div>
  );
}
