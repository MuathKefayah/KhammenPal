import { Mini } from "./Mini.jsx";
import { useT } from "../lib/ctx.js";

export function HowTo() {
  const t = useT();
  return (
    <div className="howto">
      <p className="lead">{t.howLead}</p>
      <h3>{t.colors}</h3>
      <ul>
        {["hit", "near", "miss"].map((tone, i) => (
          <li key={tone}><Mini tone={tone}>{t.sample[i]}</Mini><span>{t[tone]}</span></li>
        ))}
      </ul>
      {t.maps && (
        <>
          <h3>{t.letters}</h3>
          <ul>
            {t.maps.map(([from, to]) => (
              <li key={to}>
                {from.map(c => <Mini key={c}>{c}</Mini>)}
                <span className="arrow" aria-label={t.writes}>{t.dir === "rtl" ? "←" : "→"}</span>
                {[...to].map(c => <Mini key={c} tone="gold">{c}</Mini>)}
              </li>
            ))}
          </ul>
        </>
      )}
      <h3>{t.howChallengeTitle}</h3>
      <ol className="steps">
        {t.howChallenge.map(step => <li key={step}><span>{step}</span></li>)}
      </ol>
      <h3>{t.howBadgesTitle}</h3>
      <ol className="steps plain">
        {t.howBadges.map(step => <li key={step}><span>{step}</span></li>)}
      </ol>
    </div>
  );
}
