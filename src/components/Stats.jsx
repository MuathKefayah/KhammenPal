import { useT } from "../lib/ctx.js";

export function Stats({ played, wins, streak, best }) {
  const t = useT();
  return (
    <dl className="stats">
      {[streak, best, played, wins].map((n, i) => <div key={i}><dt>{t.stats[i]}</dt><dd>{n}</dd></div>)}
    </dl>
  );
}
