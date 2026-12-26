import { FLAG, MAX_FREEZE, SYNC_KEY } from "./consts.jsx";
import { dayNumber, score } from "./game.js";

export const weekNo = () => Math.floor((dayNumber() + 4) / 7);

export const inWeek = p => Math.floor((p.weekScore ?? 0) / 1000) === weekNo();

export const weekPts = p => (p && inWeek(p) ? p.weekScore % 1000 : 0);

export const monthNo = (d = new Date()) => d.getUTCFullYear() * 12 + d.getUTCMonth();

export const inMonth = p => Math.floor((p.monthScore ?? 0) / 10000) === monthNo();

export const monthPts = p => (p && inMonth(p) ? p.monthScore % 10000 : 0);

export const monthLabel = (m, lang) => {
  try { return new Date(Date.UTC(Math.floor(m / 12), m % 12, 1)).toLocaleDateString(lang === "ar" ? "ar-SY-u-nu-latn" : lang, { month: "long", year: "numeric", timeZone: "UTC" }); }
  catch { return String(m); }
};

export const daysLeftInMonth = () => { const d = new Date(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).getTime() / 864e5 - d.getTime() / 864e5; };


export const b64ToBytes = s => {
  const p = (s + "=".repeat((4 - s.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(p), c => c.charCodeAt(0));
};


export const monthKey = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };


// حماية سلسلة: واحدة كل شهر، وواحدة إضافية عند كل 7 أيام بالسلسلة (سقف 2)
export function grantFreeze(s) {
  const k = monthKey();
  if (s.fzMonth === k) return s;
  return { ...s, freeze: Math.min(MAX_FREEZE, (s.freeze ?? 0) + 1), fzMonth: k };
}


export async function makeCard({ t, guesses, answer, won, streak }) {
  try { await Promise.all([document.fonts.load("800 100px Alexandria"), document.fonts.load("600 44px Alexandria")]); } catch {}
  const W = 1080, H = 1920, rtl = t.dir === "rtl";
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext("2d");
  const font = (w, s) => `${w} ${s}px Alexandria, Tahoma, sans-serif`;
  const bg = c.createRadialGradient(W / 2, 0, 100, W / 2, 500, 1500);
  bg.addColorStop(0, "#1c2748"); bg.addColorStop(1, "#0b1020");
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.direction = t.dir; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillStyle = "#e3c577"; c.font = font(800, 130); c.fillText(t.title, W / 2, 360);
  c.fillStyle = "#f3f1ea"; c.font = font(800, 110); c.fillText(`${won ? guesses.length : "X"}/6`, W / 2, 530);
  const size = 132, gap = 20, N = guesses[0]?.length ?? 5, left = (W - (N * size + (N - 1) * gap)) / 2;
  const colors = { hit: "#1f9d78", near: "#c98a24", miss: "#2b3452" };
  guesses.forEach((g, i) => score(g, answer).forEach((r, j) => {
    const x = left + (rtl ? N - 1 - j : j) * (size + gap), y = 650 + i * (size + gap);
    c.fillStyle = colors[r];
    c.beginPath(); c.roundRect(x, y, size, size, 28); c.fill();
  }));
  const bottom = 650 + guesses.length * (size + gap);
  if (streak > 0) { c.fillStyle = "#e3c577"; c.font = font(600, 60); c.fillText(`${t.stats[0]} ${streak}`, W / 2, bottom + 80); }
  c.fillStyle = "#e3c577"; c.font = font(600, 48);
  c.fillText(location.host + location.pathname.replace(/\/$/, ""), W / 2, 1700);
  c.fillStyle = "#9aa3bd"; c.font = font(400, 40);
  c.fillText(t.made.replace(FLAG, "").trim(), W / 2, 1780);
  return new Promise(resolve => canvas.toBlob(resolve, "image/png"));
}


export const isApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);

export const storeLink = ({ ios, q }) => ios && (isApple ? ios : `https://play.google.com/store/search?q=${encodeURIComponent(q)}&c=apps`);


// ---------- لوحة المشرف (عربي فقط) ----------
export const fmtDate = at => {
  const d = new Date(at);
  return `${d.toLocaleDateString("en-GB")} ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
};

export const readLocal = () => {
  const o = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (SYNC_KEY.test(k)) o[k] = localStorage.getItem(k);
    }
  } catch {}
  return o;
};

export const maxObj = (x = {}, y = {}, f) => { const o = { ...x }; Object.keys(y).forEach(k => { o[k] = k in o ? f(o[k], y[k]) : y[k]; }); return o; };

export function mergeKey(k, l, c) {
  if (l == null) return c;
  if (c == null) return l;
  try {
    const L = JSON.parse(l), C = JSON.parse(c);
    if (k === "kk-settings2") return l;
    if (k === "kk-stats") return (C.played ?? 0) > (L.played ?? 0) ? c : l;
    if (k === "kk-done") return JSON.stringify([...new Set([...(L ?? []), ...(C ?? [])])]);
    if (k.startsWith("kk-arch-")) return (C.guesses?.length ?? 0) > (L.guesses?.length ?? 0) ? c : l;
    if (k.startsWith("kk-daily2")) return (C.day ?? 0) > (L.day ?? 0) || (C.day === L.day && (C.guesses?.length ?? 0) > (L.guesses?.length ?? 0)) ? c : l;
    if (k === "kk-ach") {
      const m = { ...L };
      ["wins", "oneShot", "fast", "roomWins", "played", "tries", "hard"].forEach(f => { m[f] = Math.max(L[f] ?? 0, C[f] ?? 0); });
      m.langs = maxObj(L.langs, C.langs, Math.max); m.cats = maxObj(L.cats, C.cats, Math.max);
      m.got = { ...C.got, ...L.got }; m.hist = maxObj(L.hist, C.hist, Math.max);
      m.seen = [...new Set([...(C.seen ?? []), ...(L.seen ?? [])])].slice(-60);
      m.dist = (L.dist ?? []).map((v, i) => Math.max(v, C.dist?.[i] ?? 0));
      m.byLang = maxObj(L.byLang, C.byLang, (p, q) => ({ p: Math.max(p.p, q.p), w: Math.max(p.w, q.w) }));
      return JSON.stringify(m);
    }
  } catch {}
  return l;
}
