import { useT } from "../lib/ctx.js";
import { lenOfCat } from "../lib/game.js";

export function DuelBar({ room, myId, round }) {
  const t = useT(), D = t.duel;
  const opp = room.host === myId ? room.guest : room.host;
  const oppName = room.host === myId ? room.guestName : room.hostName;
  const p = room.p?.[opp];
  const rows = p && p.r === round ? p.rows : [];
  const cls = { h: "hit", n: "near", m: "miss" };
  return (
    <div className="duel-bar" aria-label={D.opp(oppName)}>
      <small><bdi>{D.opp(oppName)}</bdi></small>
      <div className="dmini">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="mrow">
            {Array.from({ length: lenOfCat(room.cat) }, (_, j) => <i key={j} className={rows[i] ? cls[rows[i][j]] : ""} />)}
          </div>
        ))}
      </div>
    </div>
  );
}
