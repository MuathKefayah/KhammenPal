import React, { useEffect, useState } from "react";
import { MAX_FREEZE } from "../lib/consts.jsx";
import { dayNumber, store } from "../lib/game.js";
import { grantFreeze } from "../lib/misc.js";

export function useStats(result) {
  const [stats, setStats] = useState(() => {
    const base = { played: 0, wins: 0, streak: 0, best: 0, day: 0, ...store.get("kk-stats") };
    const g = grantFreeze(base);
    if (g !== base) store.set("kk-stats", g);
    return g;
  });
  useEffect(() => {
    if (!result) return;
    setStats(s => {
      if (s.day >= result.day) return s;
      const missed = result.day - s.day - 1;
      let streak, freeze = s.freeze ?? 0, saved = s.saved;
      if (!result.won) streak = 0;
      else if (s.day === result.day - 1) streak = s.streak + 1;
      else if (s.day > 0 && s.streak > 0 && missed > 0 && missed <= freeze) { streak = s.streak + 1; freeze -= missed; saved = { day: result.day, n: missed }; }
      else streak = 1;
      if (result.won && streak > s.streak && streak % 7 === 0) freeze = Math.min(MAX_FREEZE, freeze + 1);
      const next = { ...s, played: s.played + 1, wins: s.wins + (result.won ? 1 : 0), streak, best: Math.max(s.best, streak), day: result.day, freeze, saved };
      store.set("kk-stats", next);
      return next;
    });
  }, [result]);
  const missed = dayNumber() - 1 - stats.day;
  const protectedNow = missed > 0 && stats.streak > 0 && missed <= (stats.freeze ?? 0);
  return { ...stats, streak: missed <= 0 || protectedNow ? stats.streak : 0, frozen: protectedNow, freeze: stats.freeze ?? 0 };
}
