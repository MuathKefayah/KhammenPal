import React, { useState } from "react";

export function AdminLogin({ admin, authApi, uid }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const show = admin || /[?&]admin\b/.test(location.search);
  if (!show) return null;
  const submit = async e => {
    e.preventDefault(); setErr("");
    try { await authApi.signIn(email.trim(), pass); location.reload(); }
    catch { setErr("الإيميل أو كلمة السر غلط."); }
  };
  return (
    <section className="card admin-login">
      <h3>🔐 المشرف</h3>
      {admin ? (
        <>
        <p dir="ltr" style={{ overflowWrap: "anywhere", margin: 0 }}>UID: <code>{uid}</code></p>
        <button className="ghost" onClick={async () => { await authApi.signOut(); location.href = location.pathname; }}>تسجيل الخروج</button>
        </>
      ) : (
        <form className="form" onSubmit={submit}>
          <input type="email" dir="ltr" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" aria-label="Email" />
          <input type="password" dir="ltr" autoComplete="current-password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Password" aria-label="Password" />
          <button className="primary" disabled={!authApi}>دخول</button>
          {err && <p>{err}</p>}
        </form>
      )}
    </section>
  );
}
