import { useT } from "../lib/ctx.js";
import { score } from "../lib/game.js";

export function Heat({ answer, guesses }) {
  const t = useT();
  const last = guesses[guesses.length - 1];
  const value = last ? score(last, answer).reduce((n, r) => n + { hit: 20, near: 10, miss: 0 }[r], 0) : 0;
  const word = t.heat[!last ? 0 : value === 100 ? 4 : value >= 60 ? 3 : value >= 30 ? 2 : 1];
  return (
    <div className="heat">
      <div><span>{word}</span><span>{value}%</span></div>
      <meter min="0" max="100" value={value} aria-label={t.heatLabel} />
    </div>
  );
}
