import React, { useEffect, useState } from "react";
import { useT } from "../lib/ctx.js";

export function InstallCard() {
  const t = useT();
  const [evt, setEvt] = useState(window.__installEvt || null);
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  useEffect(() => {
    const on = () => setEvt(window.__installEvt);
    addEventListener("kk-install", on);
    return () => removeEventListener("kk-install", on);
  }, []);
  if (standalone) return null;
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const steps = ios ? t.installIos : android ? t.installAndroid : t.installOther;
  return (
    <section className="card">
      <h3>📲 {t.installTitle}</h3>
      <p>{evt ? t.installText : steps}</p>
      {evt && <button className="primary" onClick={async () => { evt.prompt(); try { await evt.userChoice; } catch {} window.__installEvt = null; setEvt(null); }}>{t.installBtn}</button>}
    </section>
  );
}
