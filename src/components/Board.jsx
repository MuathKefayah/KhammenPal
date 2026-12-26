import { useT } from "../lib/ctx.js";
import { score } from "../lib/game.js";

export function Board({ answer, guesses, cur, shake }) {
  const t = useT();
  return (
    <div id="board" dir={t.dir} style={{ "--cols": answer?.length ?? 5 }}>
      {Array.from({ length: 6 }, (_, i) => {
        const guess = guesses[i];
        const result = guess && score(guess, answer);
        const active = i === guesses.length;
        const text = guess || (active ? cur : "");
        return (
          <div key={active ? `${i}-${shake}` : i} className={active && shake ? "row shake" : guess && guess === answer ? "row win" : "row"}>
            {Array.from({ length: answer?.length ?? 5 }, (_, j) => (
              <div key={j} className={`tile ${result?.[j] ?? ""}`} style={{ "--j": j }}
                   aria-label={result ? `${guess[j]} ${t[result[j]]}` : undefined}>{text[j]}</div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
