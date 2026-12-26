import { EXTRA, WORDLISTS, fixWord } from "../data/words.js";
import { LANGS } from "../i18n/langs.js";

export const DAILY_FROM = 20802;

export const DAILY_OLD = { ar: 179, en: 72, tr: 72, es: 69 };

export const wordsOf = lang => Object.values(WORDLISTS[lang]).flat();

export const catOf = (lang, w) => Object.keys(WORDLISTS[lang]).find(k => WORDLISTS[lang][k].includes(w));

export const RANK = { miss: 1, near: 2, hit: 3 };

export const lettersOf = lang => LANGS[lang].rows.join("").replace("⌫", "");

export const validWord = (lang, w) => w.length === 5 && [...w].every(c => lettersOf(lang).includes(c));

export const lenOfCat = c => (/^L\d$/.test(c) ? +c[1] : 5);

export const listOf = (lang, cat) => (cat === "all" || !cat ? wordsOf(lang) : /^L\d$/.test(cat) ? EXTRA[cat][lang] : WORDLISTS[lang][cat]);

export const catKeys = lang => [...Object.keys(WORDLISTS[lang]), "L4", "L6"];


export const dayNumber = () => {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
};

export const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};


export function score(guess, answer) {
  const left = [...answer];
  const result = Array(answer.length).fill("miss");
  [...guess].forEach((c, i) => { if (left[i] === c) { result[i] = "hit"; left[i] = null; } });
  [...guess].forEach((c, i) => {
    if (result[i] === "hit") return;
    const j = left.indexOf(c);
    if (j > -1) { result[i] = "near"; left[j] = null; }
  });
  return result;
}


// الوضع الصعب: لازم كل تخمين يستخدم التلميحات اللي طلعت قبله
export function hardViolation(prev, cur, answer) {
  const need = {};
  for (const g of prev) {
    const s = score(g, answer), c = {};
    for (let i = 0; i < answer.length; i++) {
      if (s[i] === "hit" && cur[i] !== g[i]) return { k: "pos", a: [i + 1, g[i]] };
      if (s[i] !== "miss") c[g[i]] = (c[g[i]] || 0) + 1;
    }
    for (const L in c) need[L] = Math.max(need[L] || 0, c[L]);
  }
  for (const L in need) if ([...cur].filter(x => x === L).length < need[L]) return { k: "letter", a: [L] };
  return null;
}

export const hardOk = (guesses, answer) => guesses.every((g, i) => !hardViolation(guesses.slice(0, i), g, answer));


export const isWon = g => g.guesses.includes(g.answer);

export const isDone = g => isWon(g) || g.guesses.length === 6;

export const endMessage = g => isWon(g) ? { k: "won", a: [g.guesses.length] }
  : g.mode === "room" ? { k: "roomOut" } : { k: "lost", a: [fixWord(g.answer)] };


export const friendParam = (() => {
  const f = new URLSearchParams(location.search).get("f");
  return f && /^[A-Za-z0-9]{10,40}$/.test(f) ? f : null;
})();


export const roomParam = (() => {
  const q = new URLSearchParams(location.search);
  const duel = q.get("du"), id = duel || q.get("ch"), lang = q.get("l");
  return id && /^[A-Za-z0-9]{10,40}$/.test(id) ? { id, lang: LANGS[lang] ? lang : "ar", kind: duel ? "duel" : "room" } : null;
})();

export const roundKey = r => (r ? `${r.id}:${r.round}` : null);

export const roomStore = key => `kk-room-${key}`;


export const dailyKey = lang => (lang === "ar" ? "kk-daily2" : `kk-daily2-${lang}`);


export const ARCHIVE_START = 20788;

export const archKey = (lang, day) => `kk-arch-${lang}-${day}`;

export const dailyWord = (lang, day) => {
  const words = wordsOf(lang);
  // الكلمات الجديدة انضافت بآخر القائمة؛ قبل هالتاريخ نضل على الحجم القديم عشان كلمة اليوم تكون نفسها عند الكل
  const n = day >= DAILY_FROM ? words.length : DAILY_OLD[lang];
  return words[(day * 37) % n];
};

export const dayLabel = (lang, day) => new Date(day * 864e5).toLocaleDateString(lang === "ar" ? "ar-PS" : lang, { timeZone: "UTC", day: "numeric", month: "long" });

export const archiveStatus = (lang, day) => {
  const g = store.get(archKey(lang, day))?.guesses ?? [];
  const ans = dailyWord(lang, day);
  return g.includes(ans) ? "win" : g.length >= 6 ? "fail" : g.length ? "part" : "";
};


export function newGame({ lang, mode, cat = "all", previous, room, day = 0 }) {
  const today = dayNumber();
  let answer = null, guesses = [];
  if (mode === "room") {
    if (room) {
      lang = room.lang;
      const list = listOf(lang, room.cat) ?? wordsOf(lang);
      answer = list[room.i % list.length];
      guesses = store.get(roomStore(roundKey(room)))?.guesses ?? [];
    }
  } else if (mode === "daily") {
    answer = dailyWord(lang, today);
    const saved = store.get(dailyKey(lang));
    if (saved?.day === today) ({ answer, guesses } = saved);
  } else if (mode === "archive") {
    if (day) {
      answer = dailyWord(lang, day);
      guesses = store.get(archKey(lang, day))?.guesses ?? [];
    }
  } else {
    const list = listOf(lang, cat);
    do answer = list[Math.floor(Math.random() * list.length)]; while (answer === previous);
  }
  const game = { lang, mode, cat, today, day, answer, guesses, cur: "", shake: 0, hinted: false, roomKey: roundKey(room) };
  return { ...game, msg: isDone(game) ? endMessage(game)
    : mode === "room" ? (room ? { k: "challenged", cat: room.cat } : { k: "roomLoading" })
    : mode === "archive" ? (day ? { k: "archiveDay", a: [dayLabel(lang, day)] } : { k: "raw", a: [""] })
    : { k: "category", cat: /^L\d$/.test(cat) ? cat : catOf(lang, answer) } };
}


export const firstGame = lang => newGame({ lang: roomParam?.lang ?? lang, mode: roomParam ? "room" : "daily" });


export function reducer(game, action) {
  if (action.type === "start") return action.game;
  if (action.type === "msg") return { ...game, msg: action.msg };
  if (isDone(game)) return game;
  if (action.type === "hint") {
    const found = i => game.guesses.some(g => g[i] === game.answer[i]);
    const i = Array.from({ length: game.answer?.length ?? 5 }, (_, k) => k).find(i => !found(i));
    return i === undefined ? game : { ...game, hinted: true, msg: { k: "hint", a: [i + 1, game.answer[i]] } };
  }
  const { key } = action;
  if (key === "⌫") return { ...game, cur: game.cur.slice(0, -1) };
  const L = game.answer?.length ?? 5;
  if (key !== "Enter") return game.cur.length < L ? { ...game, cur: game.cur + key } : game;
  if (game.cur.length < L) return { ...game, msg: L === 5 ? { k: "short" } : { k: "raw", a: [LANGS[game.lang].shortN(L)] }, shake: game.shake + 1 };
  if (action.hard) {
    const v = hardViolation(game.guesses, game.cur, game.answer);
    if (v) { const H = LANGS[game.lang].hard; return { ...game, msg: { k: "raw", a: [v.k === "pos" ? H.pos(...v.a) : H.letter(...v.a)] }, shake: game.shake + 1 }; }
  }
  const next = { ...game, guesses: [...game.guesses, game.cur], cur: "", shake: 0 };
  next.msg = isDone(next) ? endMessage(next) : { k: "left", a: [6 - next.guesses.length] };
  return next;
}
