import React, { useState } from "react";
import { useT } from "../lib/ctx.js";

export function Account({ account, authApi }) {
  const t = useT();
  const L = t.acc;
  const [mode, setMode] = useState("create");
  const [email, setEmail] = useState("");
  const [uname, setUname] = useState("");
  const [pass, setPass] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  if (!account || !authApi) return <p>{L.offline}</p>;
  const explain = e => {
    const c = e?.code || "";
    if (c.includes("email-already") || c.includes("credential-already")) return L.errUsed;
    if (c.includes("name-taken")) return L.errTaken;
    if (c.includes("weak")) return L.errWeak;
    if (c.includes("invalid-email")) return L.errEmail;
    if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found")) return L.errCred;
    return L.errNet;
  };
  const submit = async e => {
    e.preventDefault(); setMsg(""); setBusy(true);
    try {
      if (mode === "create") {
        if (!/^[A-Za-z0-9_]{3,16}$/.test(uname.trim())) { setMsg(L.errName); setBusy(false); return; }
        await authApi.link(email.trim(), pass, uname.trim());
      }
      else await authApi.signIn(email.trim(), pass);
      try { sessionStorage.removeItem("kk-restored"); } catch {}
      location.reload();
    } catch (err) { setMsg(explain(err)); setBusy(false); }
  };
  const saveName = async e => {
    e.preventDefault(); setMsg("");
    if (!/^[A-Za-z0-9_]{3,16}$/.test(uname.trim())) { setMsg(L.errName); return; }
    setBusy(true);
    try { await authApi.setName(uname.trim()); location.reload(); }
    catch (err) { setMsg(explain(err)); setBusy(false); }
  };
  if (!account.anon && !account.name) {
    return (
      <form className="account form" onSubmit={saveName}>
        <p>{L.pickName}</p>
        <input type="text" dir="ltr" autoComplete="username" autoCapitalize="none" maxLength="16" value={uname} onChange={e => setUname(e.target.value)} placeholder={L.uname} aria-label={L.uname} required />
        <button className="primary" disabled={busy}>{L.saveName}</button>
        {msg && <p aria-live="polite" className="err">{msg}</p>}
        <p dir="ltr" style={{ overflowWrap: "anywhere" }}>{account.email}</p>
      </form>
    );
  }
  if (!account.anon) {
    return (
      <div className="account">
        <p>✅ {L.done}</p>
        {account.name && <p dir="ltr"><strong>@{account.name}</strong></p>}
        <p dir="ltr" style={{ overflowWrap: "anywhere" }}>{account.email}</p>
        <button className="ghost" onClick={async () => { await authApi.signOut(); try { sessionStorage.removeItem("kk-restored"); } catch {} location.href = location.pathname; }}>{L.signout}</button>
      </div>
    );
  }
  return (
    <form className="account form" onSubmit={submit}>
      <p>{mode === "create" ? L.intro : L.introIn}</p>
      {mode === "create" && <input type="text" dir="ltr" autoComplete="username" autoCapitalize="none" maxLength="16" value={uname} onChange={e => setUname(e.target.value)} placeholder={L.uname} aria-label={L.uname} required />}
      <input type="email" dir="ltr" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={L.email} aria-label={L.email} required />
      <input type="password" dir="ltr" autoComplete={mode === "create" ? "new-password" : "current-password"} minLength="6" value={pass} onChange={e => setPass(e.target.value)} placeholder={L.pass} aria-label={L.pass} required />
      <button className="primary" disabled={busy}>{mode === "create" ? L.create : L.signin}</button>
      {msg && <p aria-live="polite" className="err">{msg}</p>}
      {mode === "signin" && <p className="warn">{L.warnIn}</p>}
      <button type="button" className="ghost" onClick={() => { setMode(mode === "create" ? "signin" : "create"); setMsg(""); }}>{mode === "create" ? L.haveAcc : L.noAcc}</button>
      {mode === "signin" && <button type="button" className="ghost" onClick={async () => { try { await authApi.reset(email.trim()); setMsg(L.resetSent); } catch (err) { setMsg(explain(err)); } }}>{L.forgot}</button>}
    </form>
  );
}
