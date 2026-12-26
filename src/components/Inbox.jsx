import React, { useState } from "react";
import { Sure } from "./Sure.jsx";
import { useAdminList } from "../hooks/useAdminList.js";
import { TYPES } from "../lib/consts.jsx";
import { fmtDate } from "../lib/misc.js";

export function Inbox({ api }) {
  const [rows, code] = useAdminList(api, "feedback");
  const [type, setType] = useState(TYPES[0]);
  const labels = { "مشكلة": "🐞 مشاكل", "كلمة جديدة": "🆕 كلمات جديدة", "اقتراح": "💡 اقتراحات" };
  const order = ["مشكلة", "كلمة جديدة", "اقتراح"];
  if (rows === undefined) return <p className="dim">عم نحمّل…</p>;
  if (rows === null) return <p className="dim">ما قدرنا نقرأ الرسائل ({code}). غالباً الـ UID بالقواعد مش نفس UID حسابك، أو القواعد ما انعملها Publish. شوف الـ UID بالإعدادات تحت 🔐 المشرف.</p>;
  const open = ty => rows.filter(r => r.type === ty && !r.done).length;
  const list = rows.filter(r => r.type === type).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || b.at - a.at);
  return (
    <section className="admin">
      <div className="bar">
        {order.map(ty => (
          <button key={ty} aria-pressed={type === ty} onClick={() => setType(ty)}>
            {labels[ty]}{open(ty) > 0 && <b className="badge">{open(ty)}</b>}
          </button>
        ))}
      </div>
      {list.length === 0 && <p className="dim">ما في رسائل هون.</p>}
      {list.map(r => (
        <article key={r.id} className={r.done ? "item done" : "item"}>
          <p className="body">{r.text}</p>
          <div className="meta">
            <span dir="ltr">{fmtDate(r.at)}</span>
            {r.contact && <span>📞 <bdi>{r.contact}</bdi></span>}
          </div>
          <div className="acts">
            <button className="ghost small" onClick={() => api.patch("feedback", r.id, { done: !r.done })}>{r.done ? "رجّعها للمفتوحة" : "✓ تمت المعالجة"}</button>
            <Sure label="حذف" onYes={() => api.remove("feedback", r.id)} />
          </div>
        </article>
      ))}
    </section>
  );
}
