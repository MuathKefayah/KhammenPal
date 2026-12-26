import React, { useEffect } from "react";
import { ACH } from "../lib/consts.jsx";
import { useT } from "../lib/ctx.js";
import { Sfx } from "../lib/sfx.js";

export function Toast({ ids, onDone }) {
  const t = useT();
  useEffect(() => { Sfx.win(); const id = setTimeout(onDone, 4200); return () => clearTimeout(id); }, [ids]);
  const a = ACH.find(x => x.id === ids[0]);
  if (!a) return null;
  return (
    <div className="toast" role="status" onClick={onDone}>
      <span>{a.icon}</span>
      <div><small>{t.badgeNew}{ids.length > 1 ? ` (+${ids.length - 1})` : ""}</small><strong>{(a.n[t.code] ?? a.n.ar)[0]}</strong></div>
    </div>
  );
}
