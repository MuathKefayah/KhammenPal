// ---------- الصوت (Web Audio، بدون ملفات) ----------
export const Sfx = (() => {
  let ctx = null, enabled = true;
  const get = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  };
  const tone = (freq, at, dur, type = "sine", vol = 0.12) => {
    const c = get(); if (!c || !enabled) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  };
  const NOTE = { hit: 784, near: 587, miss: 330 };
  return {
    set: v => { enabled = v; },
    tick: () => tone(520, 0, 0.04, "triangle", 0.05),
    reveal: states => states.forEach((s, i) => tone(NOTE[s], i * 0.11, 0.18, s === "miss" ? "triangle" : "sine", s === "miss" ? 0.07 : 0.11)),
    buzz: () => { tone(160, 0, 0.14, "sawtooth", 0.06); tone(130, 0.1, 0.16, "sawtooth", 0.06); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.45 + i * 0.12, 0.28, "sine", 0.13)),
    lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.45 + i * 0.16, 0.3, "triangle", 0.1)),
  };
})();
