import React, { useEffect, useState } from "react";
import { Avatar } from "./Avatar.jsx";
import { useT } from "../lib/ctx.js";
import { daysLeftInMonth, monthLabel, monthNo, monthPts, weekPts } from "../lib/misc.js";

export function Leaderboard({ players, weekly, monthly, champs, myId, me, ready, error, join, pending, account, friends, friendProfiles, startView }) {
  const hasAccountName = !!(account && !account.anon && account.name);
  const t = useT();
  const [view, setView] = useState(startView || "all");
  const [fnote, setFnote] = useState("");
  const [draft, setDraft] = useState(null);
  const week = view === "week", month = view === "month", fr = view === "friends";
  const lang = t.code;
  const val = p => (month ? monthPts(p) : week ? weekPts(p) : p.points ?? 0);
  useEffect(() => {
    if (!fr || !friends) return;
    friends.load();
    const id = setInterval(() => friends.load(), 30000);
    return () => clearInterval(id);
  }, [fr, !!friends]);
  const invite = async () => {
    const url = `${location.origin}${location.pathname}?f=${myId}&l=${lang}`;
    try { if (navigator.share) { await navigator.share({ title: t.title, text: t.fr.shareText, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(url); setFnote(t.fr.copied); } catch { setFnote(url); }
  };
  const sorted = fr ? [...(friendProfiles ?? []), ...(me ? [{ ...me, id: myId }] : [])].filter((p, i, arr) => arr.findIndex(q => q.id === p.id) === i) : [...(month ? monthly : week ? weekly : players)].sort((a, b) => val(b) - val(a) || a.played - b.played);
  const podium = !fr && sorted.length >= 3 && val(sorted[0]) > 0;
  const top = sorted;
  const rest = podium ? top.slice(3) : top;
  const base = podium ? 3 : 0;
  const myIdx = top.findIndex(p => p.id === myId);
  const meP = me ?? (myIdx >= 0 ? top[myIdx] : null);
  const above = myIdx > 0 ? top[myIdx - 1] : null;
  const crownOf = p => (champs?.[0]?.uid === p.id && champs[0].m === monthNo() - 1 ? " 👑" : "");
  const outside = me && !sorted.some(p => p.id === myId);
  const submit = e => {
    e.preventDefault();
    const name = (draft ?? me?.name ?? "").trim();
    if (name) join(name);
    document.activeElement.blur();
  };
  return (
    <section id="players">
      <h2>{t.leaders}</h2>
      {ready && !hasAccountName && (
        <form id="join" onSubmit={submit}>
          <input maxLength="20" placeholder={t.yourName} aria-label={t.yourName} autoComplete="off"
                 value={draft ?? me?.name ?? ""} onChange={e => setDraft(e.target.value)} />
          <button>{t.save}</button>
        </form>
      )}
      <div className="bar" role="group">
        <button aria-pressed={view === "all"} onClick={() => setView("all")}>{t.lbAll}</button>
        <button aria-pressed={week} onClick={() => setView("week")}>{t.lbWeek}</button>
        <button aria-pressed={month} onClick={() => setView("month")}>👑 {t.mon.tab}</button>
        <button aria-pressed={fr} onClick={() => setView("friends")}>👥 {t.fr.tab}</button>
      </div>
      {fr && (
        <div className="friends-tools">
          <button className="primary" disabled={!me || !friends} onClick={invite}>{t.fr.invite}</button>
          {!me && <small>{t.fr.needName}</small>}
          {fnote && <small aria-live="polite" dir="ltr">{fnote}</small>}
          {!friendProfiles?.length && <p>{t.fr.empty}</p>}
        </div>
      )}
      {month && <p className="mon-head"><b>{monthLabel(monthNo(), lang)}</b> · {t.mon.left(Math.ceil(daysLeftInMonth()))}</p>}
      {!ready && !error && <ol className="skel" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map(k => <li key={k}><span /><span /></li>)}</ol>}
      {meP && !fr && ready && (
        <div className="myrank" role="status">
          <Avatar name={meP.name} size={40} />
          <div>
            <b>{myIdx >= 0 ? t.lb.rank(myIdx + 1) : t.lb.out}</b>
            <small>{myIdx === 0 ? t.lb.first : above && myIdx > 0 ? t.lb.gap(Math.max(1, val(above) - val(meP) + 1), above.name) : t.lb.keep}</small>
          </div>
          <strong>{t.points(val(meP))}</strong>
        </div>
      )}
      {podium && (
        <div className="podium">
          {[1, 0, 2].map(k => { const p = top[k]; return (
            <div key={p.id} className={"pd pd" + (k + 1) + (p.id === myId ? " me" : "")}>
              <span className="medal" aria-hidden="true">{["🥇", "🥈", "🥉"][k]}</span>
              <Avatar name={p.name} size={k === 0 ? 56 : 46} />
              <b><bdi>{p.name}</bdi>{crownOf(p)}</b>
              <small>{t.points(val(p))}</small>
              <i className="step" />
            </div>
          ); })}
        </div>
      )}
      <ol id="list" start={base + 1}>
        {rest.map((p, i) => (
          <li key={p.id} className={p.id === myId ? "me" : undefined}>
            <span><em className="rk">{base + i + 1}</em><Avatar name={p.name} size={30} /><bdi>{p.name}</bdi>{crownOf(p)}</span>
            <span>{t.points(val(p))}{fr && p.id !== myId && <button className="rm" aria-label={t.fr.remove(p.name)} onClick={() => friends.remove(p.id)}>✕</button>}</span>
          </li>
        ))}
        {outside && !fr && (
          <li className="me"><span><em className="rk">…</em><Avatar name={me.name} size={30} /><bdi>{me.name}</bdi></span><span>{t.points(val(me))}</span></li>
        )}
      </ol>
      <p>{error ? t[error] : ready && pending && !me && !hasAccountName ? t.needName : ready ? t.boardNote : t.loading}</p>
      {month && <p>{t.mon.note}</p>}
      <div className="champs">
        <h3>🏆 {t.mon.hall}</h3>
        {champs?.length ? (
          <ul>
            {champs.map(c => (
              <li key={c.m}><span>👑 <bdi>{c.name}</bdi></span><span>{monthLabel(c.m, lang)} · {t.points(c.points)}</span></li>
            ))}
          </ul>
        ) : <p>{t.mon.none}</p>}
      </div>
    </section>
  );
}
