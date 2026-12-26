import React, { useEffect, useRef } from "react";
import { SYNC_KEY } from "../lib/consts.jsx";
import { mergeKey, readLocal } from "../lib/misc.js";

export function useProgressSync(board) {
  const { progress, account } = board;
  const last = useRef("");
  useEffect(() => {
    if (!progress || !account || account.anon) return;
    let dead = false, cleanup = () => {};
    (async () => {
      try {
        const raw = await progress.pull();
        if (raw && !dead) {
          const cloud = JSON.parse(raw), local = readLocal();
          let changed = false;
          Object.keys(cloud).forEach(k => {
            if (!SYNC_KEY.test(k)) return;
            const merged = mergeKey(k, local[k], cloud[k]);
            if (merged !== local[k]) { try { localStorage.setItem(k, merged); } catch {} changed = true; }
          });
          if (changed && !sessionStorage.getItem("kk-restored")) {
            try { sessionStorage.setItem("kk-restored", "1"); } catch {}
            location.reload();
            return;
          }
        }
      } catch {}
      if (dead) return;
      const push = async () => {
        const snap = JSON.stringify(readLocal());
        if (snap === last.current || snap.length > 150000) return;
        try { await progress.push(snap); last.current = snap; } catch {}
      };
      push();
      const id = setInterval(push, 15000);
      const vis = () => { if (document.visibilityState === "hidden") push(); };
      document.addEventListener("visibilitychange", vis);
      cleanup = () => { clearInterval(id); document.removeEventListener("visibilitychange", vis); };
    })();
    return () => { dead = true; cleanup(); };
  }, [progress, account?.anon]);
}
