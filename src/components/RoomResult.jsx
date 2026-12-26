import React, { useState } from "react";
import { ShareImage } from "./ShareImage.jsx";
import { Story } from "./Story.jsx";
import { fixWord } from "../data/words.js";
import { useT } from "../lib/ctx.js";
import { catKeys } from "../lib/game.js";

export function RoomResult({ room, myId, answer, guesses, streak, onNext }) {
  const t = useT();
  const [cat, setCat] = useState(room.cat);
  const draw = room.winner.uid === "draw";
  const mine = room.winner.uid === myId || (draw && room.host === myId);
  return (
    <section className="result">
      <small>{t.word}</small>
      <strong>{fixWord(answer)}</strong>
      <Story word={answer} />
      <ShareImage guesses={guesses} answer={answer} won={guesses.includes(answer)} streak={streak} />
      {draw ? <p>🤝 {t.duel.draw}</p> : <p>🏆 {room.winner.uid === myId ? t.youWon : <bdi>{room.winner.name}</bdi>} · {t.tries(room.winner.tries)}</p>}
      {mine ? (
        <>
          <p>{t.pickNext}</p>
          <div className="bar">
            {[["all", t.all], ...catKeys(room.lang).map(k => [k, t.cats[k]])].map(([k, label]) => (
              <button key={k} aria-pressed={cat === k} onClick={() => setCat(k)}>{label}</button>
            ))}
          </div>
          <button className="primary" onClick={() => onNext(cat)}>{t.startNext}</button>
        </>
      ) : <p>{draw ? t.duel.drawWait : t.waitNext(room.winner.name)}</p>}
    </section>
  );
}
