import React, { useEffect, useState } from "react";
import { ACH } from "../lib/consts.jsx";
import { store } from "../lib/game.js";

export function useAchievements(ev, best) {
  const [ach, setAch] = useState(() => ({ wins: 0, oneShot: 0, fast: 0, roomWins: 0, langs: {}, cats: {}, seen: [], got: {}, played: 0, dist: [0, 0, 0, 0, 0, 0, 0], tries: 0, byLang: {}, hist: {}, ...store.get("kk-ach") }));
  const [fresh, setFresh] = useState([]);
  useEffect(() => {
    if (!ev) return;
    setAch(prev => {
      if (prev.seen.includes(ev.id)) return prev;
      const n = { ...prev, seen: [...prev.seen.slice(-60), ev.id], langs: { ...prev.langs }, cats: { ...prev.cats }, dist: [...prev.dist], byLang: { ...prev.byLang }, hist: { ...prev.hist } };
      if (ev.count) {
        n.played++;
        n.dist[ev.won ? Math.min(6, ev.tries) - 1 : 6]++;
        if (ev.won) n.tries += ev.tries;
        const b = n.byLang[ev.lang] ?? { p: 0, w: 0 };
        n.byLang[ev.lang] = { p: b.p + 1, w: b.w + (ev.won ? 1 : 0) };
        if (ev.day) {
          n.hist[ev.day] = ev.won ? ev.tries : 0;
          Object.keys(n.hist).sort((x, y) => x - y).slice(0, -40).forEach(k => delete n.hist[k]);
        }
      }
      if (ev.won) {
        n.wins++;
        if (ev.tries === 1) n.oneShot++;
        if (ev.fast) n.fast++;
        if (ev.hard) n.hard = (n.hard || 0) + 1;
        if (ev.room) n.roomWins++;
        n.langs[ev.lang] = 1;
        if (ev.cat) n.cats[ev.cat] = 1;
      }
      store.set("kk-ach", n);
      return n;
    });
  }, [ev]);
  useEffect(() => {
    const state = { ...ach, best };
    const newly = ACH.filter(a => !ach.got[a.id] && a.test(state));
    if (!newly.length) return;
    setAch(prev => {
      const got = { ...prev.got };
      newly.forEach(a => { got[a.id] = Date.now(); });
      const n = { ...prev, got };
      store.set("kk-ach", n);
      return n;
    });
    setFresh(newly.map(a => a.id));
  }, [ach, best]);
  return [ach, fresh, () => setFresh([])];
}
