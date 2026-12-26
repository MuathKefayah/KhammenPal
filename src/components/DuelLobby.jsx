import React, { useState } from "react";
import { useT } from "../lib/ctx.js";

export function DuelLobby({ room, myId, link, onStart }) {
  const t = useT(), D = t.duel;
  const [copied, setCopied] = useState(false);
  const host = room.host === myId, player = host || room.guest === myId;
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); } catch {} };
  return (
    <section className="card duel-lobby">
      <h2>⚔️ {D.title}</h2>
      <div className="vs">
        <div><small>{D.host}</small><strong><bdi>{room.hostName}</bdi></strong></div>
        <b>VS</b>
        <div><small>{D.guest}</small><strong>{room.guest ? <bdi>{room.guestName}</bdi> : "…"}</strong></div>
      </div>
      {!player ? <p>{D.full}</p> : host ? (
        <>
          {!room.guest && <><p>{D.waitGuest}</p><p className="link" dir="ltr">{link}</p><button className="ghost" onClick={copy}>{copied ? t.didCopy : t.copyLink}</button></>}
          <button className="primary" disabled={!room.guest} onClick={onStart}>{D.start}</button>
        </>
      ) : <p>{D.waitHost}</p>}
    </section>
  );
}
