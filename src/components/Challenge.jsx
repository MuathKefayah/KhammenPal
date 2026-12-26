import React, { useState } from "react";
import { useT } from "../lib/ctx.js";
import { catKeys } from "../lib/game.js";

export function Challenge({ lang, rooms, only, onCreate, onDuel, onPlay }) {
  const t = useT();
  const [cat, setCat] = useState("all");
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const create = async (duel) => {
    setBusy(true); setNote(""); setLink("");
    try {
      const url = await (duel ? onDuel(cat) : onCreate(cat));
      setLink(url);
      try { await navigator.clipboard.writeText(url); setNote("linkCopied"); } catch { setNote("linkCopy"); }
    } catch { setNote("roomOffline"); }
    setBusy(false);
  };
  return (
    <section className="card">
      <h2>{t.challengeFriend}</h2>
      <p>{t.challengeText}</p>
      <p>{t.catLabel}</p>
      <div className="bar">
        {[["all", t.all], ...catKeys(lang).map(k => [k, t.cats[k]])].map(([k, label]) => (
          <button key={k} type="button" aria-pressed={cat === k} onClick={() => { setCat(k); setLink(""); setNote(""); }}>{label}</button>
        ))}
      </div>
      {only !== "duel" && <button className="primary" onClick={() => create(false)} disabled={busy || !rooms}>{t.createRoom}</button>}
      {only !== "room" && <button className="primary duel-btn" onClick={() => create(true)} disabled={busy || !rooms}>⚔️ {t.duel.create}</button>}
      {only !== "room" && <small>{t.duel.hint}</small>}
      {!rooms && <p>{t.roomOffline}</p>}
      {note && <p aria-live="polite">{t[note]}</p>}
      {link && <><p className="link" dir="ltr">{link}</p><button className="ghost" onClick={onPlay}>{t.startPlay}</button></>}
    </section>
  );
}
