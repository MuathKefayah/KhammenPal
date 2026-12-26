import React, { useState } from "react";
import { TYPES } from "../lib/consts.jsx";
import { useT } from "../lib/ctx.js";

export function Contact({ send }) {
  const t = useT();
  const [type, setType] = useState(TYPES[0]);
  const [text, setText] = useState("");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async e => {
    e.preventDefault();
    if (!text.trim()) { setNote("empty"); return; }
    setBusy(true); setNote("sending");
    try {
      await send({ type, text: text.trim(), contact: contact.trim() });
      setText(""); setNote("sent");
    } catch { setNote("sendFail"); }
    setBusy(false);
  };
  return (
    <form className="form" onSubmit={submit}>
      <div className="bar">
        {TYPES.map((v, i) => (
          <button type="button" key={v} aria-pressed={type === v} onClick={() => setType(v)}>{t.types[i]}</button>
        ))}
      </div>
      <textarea rows="4" maxLength="1000" value={text} onChange={e => setText(e.target.value)} placeholder={t.message} aria-label={t.message} />
      <input maxLength="100" value={contact} onChange={e => setContact(e.target.value)} placeholder={t.reach} aria-label={t.reach} />
      <button className="primary" disabled={busy}>{t.send}</button>
      {note && <p aria-live="polite">{t[note]}</p>}
    </form>
  );
}
