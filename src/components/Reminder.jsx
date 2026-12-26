import React, { useEffect, useState } from "react";
import { VAPID_PUBLIC } from "../config.js";
import { useT } from "../lib/ctx.js";
import { b64ToBytes } from "../lib/misc.js";

export function Reminder({ push, lang }) {
  const t = useT();
  const supported = typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (!supported) return;
    navigator.serviceWorker.ready.then(reg => reg.pushManager.getSubscription()).then(sub => {
      setOn(!!sub && Notification.permission === "granted");
      if (sub && push) push.save(sub.toJSON(), lang).catch(() => {});
    }).catch(() => {});
  }, [supported, !!push, lang]);
  if (!supported) return <p className="hint">{t.push.ios}</p>;
  const toggle = async () => {
    setBusy(true); setNote("");
    try {
      const reg = await navigator.serviceWorker.ready;
      if (on) {
        const sub = await reg.pushManager.getSubscription();
        if (sub) await sub.unsubscribe();
        await push?.remove();
        setOn(false);
      } else {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") { setNote(t.push.denied); return; }
        const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID_PUBLIC) });
        await push?.save(sub.toJSON(), lang);
        setOn(true); setNote(t.push.done);
      }
    } catch { setNote(t.push.fail); }
    finally { setBusy(false); }
  };
  return (
    <div className="reminder">
      <button className={on ? "primary" : ""} onClick={toggle} disabled={busy || !push}>{on ? t.push.off : t.push.on}</button>
      <small>{note || (push ? t.push.hint : t.push.needAcc)}</small>
    </div>
  );
}
