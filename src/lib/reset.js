// لازم يتحمّل أول شي (قبل ما اللعبة تقرأ localStorage)
import { RESET_EPOCH } from "../config.js";

try {
  const EPOCH_KEY = "kk-epoch";
  const CLEAR = /^(kk-stats|kk-ach|kk-done|kk-daily2.*|kk-arch-.*|kk-room-.*)$/;
  if (localStorage.getItem(EPOCH_KEY) !== String(RESET_EPOCH)) {
    Object.keys(localStorage).filter(k => CLEAR.test(k)).forEach(k => localStorage.removeItem(k));
    sessionStorage.removeItem("kk-restored");
    localStorage.setItem(EPOCH_KEY, String(RESET_EPOCH));
  }
} catch {}
