import React, { useState } from "react";
import { useT } from "../lib/ctx.js";

export function SupportForm({ send }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState("reflect");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [state, setState] = useState("");
  const submit = async e => {
    e.preventDefault();
    if (!send) { setState("fail"); return; }
    setState("sending");
    try {
      await send({ platform, name: name.trim(), amount: amount.trim(), note: note.trim() });
      setState("sent"); setName(""); setAmount(""); setNote("");
    } catch { setState("fail"); }
  };
  if (!open) return <button className="ghost" onClick={() => setOpen(true)}>{t.sup.open}</button>;
  return (
    <form className="form" onSubmit={submit}>
      <div className="bar">
        {[["reflect", "Reflect"], ["jawwal", "Jawwal Pay"]].map(([id, label]) => (
          <button type="button" key={id} aria-pressed={platform === id} onClick={() => setPlatform(id)}>{label}</button>
        ))}
      </div>
      <input maxLength="30" value={name} onChange={e => setName(e.target.value)} placeholder={t.sup.name} aria-label={t.sup.name} />
      <input maxLength="20" value={amount} onChange={e => setAmount(e.target.value)} placeholder={t.sup.amount} aria-label={t.sup.amount} />
      <input maxLength="200" value={note} onChange={e => setNote(e.target.value)} placeholder={t.sup.note} aria-label={t.sup.note} />
      <button className="primary" disabled={state === "sending"}>{t.sup.send}</button>
      {state && state !== "sending" && <p aria-live="polite">{t.sup[state]}</p>}
    </form>
  );
}
