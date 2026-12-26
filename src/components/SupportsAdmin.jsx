import { Sure } from "./Sure.jsx";
import { useAdminList } from "../hooks/useAdminList.js";
import { JAWWAL_ICON, REFLECT_ICON } from "../lib/icons.js";
import { fmtDate } from "../lib/misc.js";

export function SupportsAdmin({ api }) {
  const [rows, code] = useAdminList(api, "supports");
  if (rows === undefined) return <p className="dim">عم نحمّل…</p>;
  if (rows === null) return <p className="dim">ما قدرنا نقرأ الدعم ({code}). غالباً الـ UID بالقواعد مش نفس UID حسابك، أو القواعد ما انعملها Publish. شوف الـ UID بالإعدادات تحت 🔐 المشرف.</p>;
  const icons = { reflect: REFLECT_ICON, jawwal: JAWWAL_ICON };
  const names = { reflect: "Reflect", jawwal: "Jawwal Pay" };
  const okCount = p => rows.filter(r => r.confirmed && r.platform === p).length;
  return (
    <section className="admin">
      <p className="dim">كل واحد بيعرّفنا بنفسه، فقارن مع تطبيق ريفليكت/جوال باي قبل ما تأكّد.</p>
      <dl className="stats">
        <div><dt>مؤكَّد Reflect</dt><dd>{okCount("reflect")}</dd></div>
        <div><dt>مؤكَّد Jawwal</dt><dd>{okCount("jawwal")}</dd></div>
        <div><dt>بانتظار التأكيد</dt><dd>{rows.filter(r => !r.confirmed).length}</dd></div>
      </dl>
      {rows.length === 0 && <p className="dim">لسا حدا ما عرّفنا.</p>}
      {rows.map(r => (
        <article key={r.id} className={r.confirmed ? "item ok" : "item"}>
          <div className="head">
            <img className="payicon" src={icons[r.platform]} alt={names[r.platform]} />
            <div>
              <strong><bdi>{r.name || "بدون اسم"}</bdi></strong>
              <small dir="ltr">{fmtDate(r.at)}</small>
            </div>
            {r.amount && <span className="amt"><bdi>{r.amount}</bdi></span>}
          </div>
          {r.note && <p className="body">{r.note}</p>}
          <div className="acts">
            <button className={r.confirmed ? "ghost small" : "primary small"} onClick={() => api.patch("supports", r.id, { confirmed: !r.confirmed })}>
              {r.confirmed ? "✓ مؤكَّد (إلغاء)" : "تأكيد وصول الدعم"}
            </button>
            <Sure label="حذف" onYes={() => api.remove("supports", r.id)} />
          </div>
        </article>
      ))}
    </section>
  );
}
