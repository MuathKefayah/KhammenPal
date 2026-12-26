import { useT } from "../lib/ctx.js";
import { ARCHIVE_START, archiveStatus, dayLabel, dayNumber } from "../lib/game.js";

export function ArchivePicker({ lang, onPick }) {
  const t = useT();
  const today = dayNumber();
  const days = [];
  for (let d = today - 1; d >= Math.max(ARCHIVE_START, today - 90); d--) days.push(d);
  return (
    <section className="archive">
      <p className="dim">{t.archiveHint}</p>
      {days.length === 0 && <p className="dim">{t.archiveEmpty}</p>}
      <div className="days">
        {days.map(d => {
          const st = archiveStatus(lang, d);
          const [dd, ...mm] = dayLabel(lang, d).split(" ");
          return (
            <button key={d} className={`day ${st}`} onClick={() => onPick(d)}>
              <b>{dd}</b><small>{mm.join(" ")}</small>
              <i aria-hidden="true">{st === "win" ? "✓" : st === "fail" ? "✕" : st === "part" ? "…" : ""}</i>
            </button>
          );
        })}
      </div>
      <p className="dim small">{t.archiveNote}</p>
    </section>
  );
}
