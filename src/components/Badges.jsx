import { ACH } from "../lib/consts.jsx";
import { useT } from "../lib/ctx.js";

export function Badges({ got }) {
  const t = useT();
  return (
    <div className="badges">
      <ul>
        {ACH.map(a => {
          const [title, desc] = a.n[t.code] ?? a.n.ar;
          return (
            <li key={a.id} className={got[a.id] ? "on" : "off"}>
              <span className="ic" aria-hidden="true">{got[a.id] ? a.icon : "🔒"}</span>
              <div><strong>{title}</strong><small>{desc}</small></div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
