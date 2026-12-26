import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { ENABLE_REMINDER } from "./config.js";
import { About } from "./components/About.jsx";
import { Account } from "./components/Account.jsx";
import { AdminLogin } from "./components/AdminLogin.jsx";
import { ArchivePicker } from "./components/ArchivePicker.jsx";
import { Badges } from "./components/Badges.jsx";
import { Board } from "./components/Board.jsx";
import { Challenge } from "./components/Challenge.jsx";
import { Choice } from "./components/Choice.jsx";
import { Confetti } from "./components/Confetti.jsx";
import { Countdown } from "./components/Countdown.jsx";
import { DuelBar } from "./components/DuelBar.jsx";
import { DuelLobby } from "./components/DuelLobby.jsx";
import { Features } from "./components/Features.jsx";
import { Flag } from "./components/Flag.jsx";
import { Heat } from "./components/Heat.jsx";
import { Inbox } from "./components/Inbox.jsx";
import { InstallCard } from "./components/InstallCard.jsx";
import { Key } from "./components/Key.jsx";
import { Leaderboard } from "./components/Leaderboard.jsx";
import { Modal } from "./components/Modal.jsx";
import { Onboard } from "./components/Onboard.jsx";
import { Reminder } from "./components/Reminder.jsx";
import { RoomBar } from "./components/RoomBar.jsx";
import { RoomResult } from "./components/RoomResult.jsx";
import { Section } from "./components/Section.jsx";
import { ShareImage } from "./components/ShareImage.jsx";
import { Stats } from "./components/Stats.jsx";
import { StatsDetail } from "./components/StatsDetail.jsx";
import { Story } from "./components/Story.jsx";
import { SupportsAdmin } from "./components/SupportsAdmin.jsx";
import { Toast } from "./components/Toast.jsx";
import { TodayCard } from "./components/TodayCard.jsx";
import { WORDLISTS, fixWord } from "./data/words.js";
import { useAchievements } from "./hooks/useAchievements.js";
import { useLeaderboard } from "./hooks/useLeaderboard.js";
import { useProgressSync } from "./hooks/useProgressSync.js";
import { useSettings } from "./hooks/useSettings.js";
import { useStats } from "./hooks/useStats.js";
import { LANGS } from "./i18n/langs.js";
import { ACH } from "./lib/consts.jsx";
import { LangContext } from "./lib/ctx.js";
import { RANK, archKey, catKeys, catOf, dailyKey, firstGame, friendParam, hardOk, isDone, isWon, lettersOf, newGame, reducer, roomParam, roomStore, roundKey, score, store, wordsOf } from "./lib/game.js";
import { Sfx } from "./lib/sfx.js";

export default function App() {
  const [tab, setTab] = useState("game");
  const [settings, updateSettings] = useSettings();
  const [game, dispatch] = useReducer(reducer, settings.lang, firstGame);
  const { lang } = game;
  const t = LANGS[lang];
  const { mode, cat, answer, guesses, today } = game;
  const [roomId, setRoomId] = useState(roomParam?.id ?? null);
  const [roomKind, setRoomKind] = useState(roomParam?.kind ?? "room");
  const [cd, setCd] = useState(0);
  const [pendingFriend, setPendingFriend] = useState(null);
  const [lbStart, setLbStart] = useState(undefined);
  const [chOnly, setChOnly] = useState(undefined);
  const hardRef = useRef(false);
  const [room, setRoom] = useState(null);
  const [roomGone, setRoomGone] = useState(false);
  const [closedId, setClosedId] = useState(null);
  const done = isDone(game);
  const won = isWon(game);

  const key = roundKey(room);
  const showResult = mode === "room" ? !!room?.winner : done;
  const resultId = `${mode}|${lang}|${answer}|${key}|${guesses.length}`;
  const t0 = useRef(null), t1 = useRef(null);
  if (done && !t1.current) t1.current = Date.now();
  if (!done) t1.current = null;
  const fast = !!(won && mode === "daily" && t0.current && t1.current && t1.current - t0.current <= 120000);
  useEffect(() => { Sfx.set(settings.sound !== "off"); }, [settings.sound]);
  const sfxPrev = useRef({ len: guesses.length, shake: game.shake, done, key: `${mode}|${answer}` });
  useEffect(() => {
    const p = sfxPrev.current, id = `${mode}|${answer}`;
    if (p.key === id) {
      if (guesses.length === p.len + 1) {
        Sfx.reveal(score(guesses[guesses.length - 1], answer));
        if (done && !p.done) (won ? Sfx.win : Sfx.lose)();
      }
      if (game.shake > p.shake) Sfx.buzz();
    }
    sfxPrev.current = { len: guesses.length, shake: game.shake, done, key: id };
  }, [guesses.length, game.shake, done, won, mode, answer]);
  const results = useMemo(() => {
    const list = [];
    if (done && mode === "daily") list.push({ id: `d${today}${lang}`, daily: true, day: today, won, tries: guesses.length, fast });
    if (roomId && room?.winner && !room.duel) list.push({ id: `r${key}`, uid: room.winner.uid, won: true, tries: room.winner.tries });
    return list;
  }, [mode, done, today, won, guesses.length, lang, roomId, room, key, fast]);
  const board = useLeaderboard(results);
  const stats = useStats(results.find(r => r.daily) ?? null);
  const iWon = mode === "room" ? room?.winner?.uid === board.myId : won;
  const achEvent = useMemo(
    () => (showResult && (mode !== "room" || board.myId)
      ? { id: resultId, won: !!iWon, tries: guesses.length, fast, hard: !!(iWon && settings.hard === "on" && hardOk(guesses, answer)), room: mode === "room", lang, cat: catOf(lang, answer), count: mode !== "room" || !!iWon, day: mode === "daily" ? today : 0 }
      : null),
    [showResult, resultId, iWon, fast, board.myId]
  );
  const [ach, fresh, clearFresh] = useAchievements(achEvent, stats.best);
  useProgressSync(board);
  useEffect(() => {
    if (!friendParam || !board.friends || !board.myId || friendParam === board.myId) return;
    let dead = false;
    board.friends.profile(friendParam).then(p => { if (!dead) setPendingFriend({ id: friendParam, name: p?.name || t.anon }); });
    return () => { dead = true; };
  }, [board.friends, board.myId]);
  const closeFriend = () => { setPendingFriend(null); try { history.replaceState(null, "", location.pathname); } catch {} };
  const addFriend = async () => {
    const ok = await board.friends.add(pendingFriend.id).catch(() => false);
    closeFriend();
    if (ok) setTab("friends");
  };
  const [hello, setHello] = useState(false);
  useEffect(() => {
    if (!board.account?.name) return;
    let shown = false;
    try { shown = sessionStorage.getItem("kk-hello") === "1"; } catch {}
    if (shown) return;
    setHello(true);
    const id = setTimeout(() => { setHello(false); try { sessionStorage.setItem("kk-hello", "1"); } catch {} }, 3500);
    return () => clearTimeout(id);
  }, [board.account?.name]);
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const [onbOpen, setOnbOpen] = useState(() => !store.get("kk-onb") && !store.get("kk-stats")?.played && !navigator.webdriver);
  const [welcomeGone, setWelcomeGone] = useState(() => !!store.get("kk-welcome"));
  const roomRef = useRef({});
  const duelOn = mode === "room" && !!room?.duel;
  const isPlayer = !duelOn || room.host === board.myId || room.guest === board.myId;
  const duelWait = duelOn && (room.status !== "play" || cd > 0 || !isPlayer);
  hardRef.current = settings.hard === "on";
  roomRef.current = { locked: !answer || duelWait || (mode === "room" && !!room?.winner), fresh: guesses.length === 0 };
  useEffect(() => { t0.current = null; }, [lang, mode, answer]);

  useEffect(() => {
    if (mode === "daily" && guesses.length) store.set(dailyKey(lang), { day: today, answer, guesses });
    if (mode === "room" && game.roomKey && guesses.length) store.set(roomStore(game.roomKey), { guesses });
    if (mode === "archive" && game.day && guesses.length) store.set(archKey(lang, game.day), { guesses });
  }, [lang, mode, today, answer, guesses, game.roomKey, game.day]);

  useEffect(() => {
    if (!roomId || !board.rooms) return;
    setRoomGone(false);
    return board.rooms.watch(roomId, r => { setRoom(r); setRoomGone(!r); }, () => setRoomGone(true), roomKind);
  }, [roomId, board.rooms, roomKind]);

  // دوّل: انضمام الضيف، عدّ تنازلي، تقدّم الخصم، التعادل
  const myName = (board.me?.name || board.account?.name || t.anon).slice(0, 20);
  useEffect(() => {
    if (!duelOn || room.guest || room.host === board.myId || !board.myId || !board.rooms) return;
    board.rooms.patch(room.id, { guest: board.myId, guestName: myName }, "duel").catch(() => {});
  }, [duelOn, room?.guest, board.myId, board.rooms]);
  useEffect(() => {
    if (!duelOn || room.status !== "play" || !isPlayer) { setCd(0); return; }
    if (store.get(roomStore(roundKey(room)))?.guesses?.length) { setCd(0); return; }
    setCd(3);
    const id = setInterval(() => setCd(c => (c <= 1 ? (clearInterval(id), 0) : c - 1)), 1000);
    return () => clearInterval(id);
  }, [duelOn, room?.status, room?.round, isPlayer]);
  useEffect(() => {
    if (!duelOn || !isPlayer || !guesses.length || game.roomKey !== key) return;
    const rows = guesses.map(g => score(g, answer).map(r => r[0]).join(""));
    board.rooms.patch(room.id, { [`p.${board.myId}`]: { r: room.round, rows } }, "duel").catch(() => {});
  }, [duelOn, guesses.length, game.roomKey]);
  useEffect(() => {
    if (!duelOn || room.winner || room.host !== board.myId || !room.guest) return;
    const lost = u => { const p = room.p?.[u]; return p?.r === room.round && p.rows.length >= 6 && p.rows[p.rows.length - 1] !== "hhhhh"; };
    if (lost(room.host) && lost(room.guest)) board.rooms.claim(room.id, { uid: "draw", name: "", tries: 0 }, "duel").catch(() => {});
  }, [duelOn, room]);

  useEffect(() => {
    if (mode !== "room" || !room || game.roomKey === key) return;
    if (room.lang !== lang) updateSettings({ lang: room.lang });
    dispatch({ type: "start", game: newGame({ mode: "room", lang, room }) });
  }, [mode, room, key, game.roomKey]);

  const claimed = useRef(new Set());
  useEffect(() => {
    if (mode !== "room" || !done || !won || !room || room.winner || game.roomKey !== key
        || !board.rooms || !board.myId || claimed.current.has(key)) return;
    claimed.current.add(key);
    board.rooms.claim(room.id, { uid: board.myId, name: myName, tries: guesses.length }, roomKind)
      .catch(() => claimed.current.delete(key));
  }, [mode, done, won, room, key, game.roomKey, board.rooms, board.myId, board.me]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.title;
  }, [lang]);

  const press = useCallback(k => {
    if (roomRef.current.locked) return;
    if (roomRef.current.fresh && !t0.current) t0.current = Date.now();
    if (k !== "Enter") Sfx.tick();
    dispatch({ type: "press", key: k, hard: hardRef.current });
  }, []);
  const start = (m, c = cat, day = 0) => {
    if (m === "room" && !room) return;
    dispatch({ type: "start", game: newGame({ lang, mode: m, cat: c, previous: answer, room, day }) });
  };
  const linkOf = (id, k = roomKind) => `${location.origin}${location.pathname}?${k === "duel" ? "du" : "ch"}=${id}&l=${room?.lang ?? lang}`;
  const enterRoom = (id, k = "room") => {
    setRoomId(id); setRoom(null); setRoomKind(k);
    try { history.replaceState(null, "", `?${k === "duel" ? "du" : "ch"}=${id}&l=${lang}`); } catch {}
    dispatch({ type: "start", game: newGame({ lang, mode: "room" }) });
  };
  const createRoom = async c => {
    const id = await board.rooms.create({ lang, cat: c, i: Math.floor(Math.random() * 1e6) });
    enterRoom(id);
    return `${location.origin}${location.pathname}?ch=${id}&l=${lang}`;
  };
  const createDuel = async c => {
    const id = await board.rooms.create({ lang, cat: c, i: Math.floor(Math.random() * 1e6), duel: true, status: "wait", hostName: myName, guest: null, guestName: "", p: {} }, "duel");
    enterRoom(id, "duel");
    return `${location.origin}${location.pathname}?du=${id}&l=${lang}`;
  };
  const startDuel = () => board.rooms.patch(room.id, { status: "play" }, "duel").catch(() => {});
  const leaveRoom = () => {
    setRoomId(null); setRoom(null); setRoomKind("room");
    try { history.replaceState(null, "", location.pathname); } catch {}
    dispatch({ type: "start", game: newGame({ lang, mode: "daily" }) });
  };
  const nextRound = c => {
    const list = WORDLISTS[room.lang][c] ?? wordsOf(room.lang);
    board.rooms.next(room.id, { cat: c, i: Math.floor(Math.random() * 1e6), round: room.round + 1 }, roomKind).catch(() => {});
  };
  const changeLang = next => {
    updateSettings({ lang: next });
    if (next !== lang) dispatch({ type: "start", game: newGame({ lang: next, mode: "daily" }) });
  };

  useEffect(() => {
    if (tab !== "game") return;
    const onKey = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === "INPUT") return;
      if (e.key === "Enter") { if (e.target.tagName !== "BUTTON") press("Enter"); }
      else if (e.key === "Backspace") press("⌫");
      else if (e.key.length === 1) { const c = t.normalize(e.key); if (lettersOf(lang).includes(c)) press(c); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [tab, press, lang]);

  const keys = useMemo(() => {
    const map = {};
    guesses.forEach(g => score(g, answer).forEach((r, i) => {
      if ((RANK[map[g[i]]] || 0) < RANK[r]) map[g[i]] = r;
    }));
    return map;
  }, [guesses, answer]);

  const share = async () => {
    const rows = guesses.map(g => (t.dir === "rtl" ? "\u200F" : "") + score(g, answer).map(r => ({ hit: "🟩", near: "🟨", miss: "⬛" })[r]).join(""));
    const text = `${t.title} ${won ? guesses.length : "X"}/6\n${rows.join("\n")}`;
    try { await navigator.clipboard.writeText(text); dispatch({ type: "msg", msg: { k: "copied" } }); }
    catch { dispatch({ type: "msg", msg: { k: "raw", a: [text] } }); }
  };

  const { k, a = [], cat: msgCat } = game.msg;
  const message = mode === "room" && roomGone ? t.roomMissing : k === "raw" ? a[0] : k === "challenged" && msgCat && msgCat !== "all" ? `${t.challenged} · ${t.cats[msgCat]}` : k === "category" ? t.category(t.cats[msgCat])
    : typeof t[k] === "function" ? t[k](...a) : t[k];

  return (
    <LangContext.Provider value={t}>
    <main dir={t.dir} lang={lang} className={"t-" + tab}>
      {onbOpen && <Onboard onDone={() => { store.set("kk-onb", 1); setOnbOpen(false); }} />}
      <header>
        <h1>{t.title}</h1>
        <div className="tatreez" aria-hidden="true" />
        {board.account?.name && (
          <button className="who" dir="ltr" onClick={() => setTab("settings")} aria-label={t.acc.playingAs(board.account.name)}>
            <b>{board.account.name[0].toUpperCase()}</b>@{board.account.name}
          </button>
        )}
      </header>
      {pendingFriend && (
        <Modal onClose={closeFriend}>
          <h3>👥 {t.fr.addTitle(pendingFriend.name)}</h3>
          <p>{t.fr.addText}</p>
          <button className="primary" onClick={addFriend}>{t.fr.add}</button>
          <button className="ghost" onClick={closeFriend}>{t.fr.later}</button>
        </Modal>
      )}
      {hello && <div className="hello" role="status" onClick={() => setHello(false)}>{t.acc.hello(board.account.name)}</div>}

      {board.admin && (
        <div className="tabs admin-tabs" role="tablist">
          {[["inbox", "📬 تواصل"], ["supports", "💝 الدعم"]].map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>
          ))}
        </div>
      )}

      {tab === "inbox" && board.admin ? <div dir="rtl"><Inbox api={board.adminApi} /></div> : tab === "supports" && board.admin ? <div dir="rtl"><SupportsAdmin api={board.adminApi} /></div> : tab === "leaders" ? <Leaderboard key={lbStart} {...board} startView={lbStart === "friends" ? undefined : lbStart} pending={results.length > 0} /> : tab === "friends" ? <Leaderboard key="fr" {...board} startView="friends" pending={results.length > 0} /> : tab === "challenge" ? <><button className="ghost small back" onClick={() => setTab("game")}>{t.nav.back}</button><Challenge key={lang} lang={lang} rooms={board.rooms} only={chOnly} onCreate={createRoom} onDuel={createDuel} onPlay={() => { setTab("game"); }} /></> : tab === "settings" ? (
        <div className="settings">
          <Choice title={t.language} value={lang} onChange={changeLang}
                  options={Object.entries(LANGS).map(([id, l]) => [id, <><Flag code={id} /> {l.name}</>])} />
          <Choice title={t.theme} value={settings.theme} onChange={theme => updateSettings({ theme })}
                  options={[["auto", t.auto], ["light", t.light], ["dark", t.dark]]} />
          <Choice title={`🎨 ${t.look.title}`} value={settings.look} onChange={look => updateSettings({ look })}
                  options={[["classic", "#e3c577"], ["olive", "#9fb55a"], ["pomegranate", "#d9686f"], ["sea", "#4fb3cc"]].map(([id, c]) => [id, <><i className="dot" style={{ background: c }} />{t.look[id]}</>])} />
          <Choice title={`🧵 ${t.look.motif}`} value={settings.motif} onChange={motif => updateSettings({ motif })}
                  options={[["on", t.soundOn], ["off", t.soundOff]]} />
          <Choice title={t.size} value={settings.size} onChange={size => updateSettings({ size })}
                  options={[["sm", t.sm], ["md", t.md], ["lg", t.lg]]} />
          <Choice title={`💀 ${t.hard.title}`} value={settings.hard} onChange={hard => updateSettings({ hard })}
                  options={[["off", t.soundOff], ["on", t.soundOn]]} />
          <p className="hint">{t.hard.hint}</p>
          <Choice title={t.sound} value={settings.sound} onChange={sound => updateSettings({ sound })}
                  options={[["on", t.soundOn], ["off", t.soundOff]]} />
          <InstallCard />
          <Stats {...stats} />
          {ENABLE_REMINDER && <Section icon="🔔" title={t.push.title}><Reminder push={board.push} lang={lang} /></Section>}
          <Section icon="✨" title={t.feat.title}><Features /></Section>
          <Section icon="📊" title={t.sd.title}><StatsDetail ach={ach} stats={stats} /></Section>
          <Section icon="🏅" title={`${t.badges} (${Object.keys(ach.got).length}/${ACH.length})`}><Badges got={ach.got} /></Section>
          <Section icon="👤" title={t.acc.title}><Account account={board.account} authApi={board.authApi} /></Section>
          <AdminLogin admin={board.admin} authApi={board.authApi} uid={board.myId} />
          <About send={board.send} sendSupport={board.sendSupport} />
        </div>
      ) : (
        <>
          <div className="bar">
            <button aria-pressed={mode === "daily"} onClick={() => start("daily")}>{t.daily}</button>
            <button aria-pressed={mode === "free"} onClick={() => start("free")}>{t.free}</button>
            <button aria-pressed={mode === "archive"} onClick={() => start("archive")}>{t.archive}</button>
            {roomId && <button aria-pressed={mode === "room"} onClick={() => start("room")}>{t.tabChallenge}</button>}
          </div>
          {mode === "free" && (
            <div className="bar">
              {[["all", t.all], ...catKeys(lang).map(k => [k, t.cats[k]])].map(([k, label]) => (
                <button key={k} aria-pressed={cat === k} onClick={() => start("free", k)}>{label}</button>
              ))}
            </div>
          )}
          {mode === "archive" && !game.day ? <ArchivePicker lang={lang} onPick={d => start("archive", cat, d)} /> : <>
          {mode === "archive" && <button className="ghost small" onClick={() => start("archive")}>{t.archiveBack}</button>}
          <div className="gplay">
          {mode === "daily" && <TodayCard streak={stats.streak} best={stats.best} done={done} won={won} tries={guesses.length} freeze={stats.freeze} frozen={stats.frozen} saved={stats.saved} />}
          <div className="legend">
            {["hit", "near", "miss"].map(k => <span key={k}><i className={k} />{t[k]}</span>)}
          </div>
          {mode === "room" && <RoomBar link={linkOf(roomId)} onLeave={leaveRoom} />}
          {duelOn && room.status !== "play" && <DuelLobby room={room} myId={board.myId} link={linkOf(roomId)} onStart={startDuel} />}
          {duelOn && room.status === "play" && isPlayer && <DuelBar room={room} myId={board.myId} round={room.round} />}
          {duelOn && cd > 0 && <div className="duel-cd" role="status" aria-live="assertive">{cd}</div>}
          <Heat answer={answer} guesses={guesses} />
          <Board {...game} />
          {((mode !== "room" && done && won) || (mode === "room" && room?.winner)) && <Confetti key={answer + key} tries={mode === "room" ? room?.winner?.tries : guesses.length} />}
          <p id="msg" aria-live="polite">{message}</p>
          {standalone && !welcomeGone && board.account?.anon && !ach.played && (
            <section className="card welcome">
              <h3>{t.acc.welcomeTitle}</h3>
              <p>{t.acc.welcomeText}</p>
              <button className="primary" onClick={() => { store.set("kk-welcome", 1); setWelcomeGone(true); setTab("settings"); }}>{t.acc.welcomeBtn}</button>
              <button className="ghost" onClick={() => { store.set("kk-welcome", 1); setWelcomeGone(true); }}>{t.acc.welcomeNo}</button>
            </section>
          )}
          {board.account && !board.account.anon && !board.account.name && (
            <section className="card welcome">
              <h3>{t.acc.pickTitle}</h3>
              <p>{t.acc.pickName}</p>
              <button className="primary" onClick={() => setTab("settings")}>{t.acc.saveName}</button>
            </section>
          )}
          {board.ready && !board.me && !(board.account && !board.account.anon && board.account.name) && <button className="ghost" onClick={() => setTab("leaders")}>{t.saveNameHint}</button>}
          {showResult && closedId === resultId && (
            <button className="primary" onClick={() => setClosedId(null)}>{t.showResult}</button>
          )}
          {showResult && closedId !== resultId && (
            <Modal cls="res" onClose={() => setClosedId(resultId)}>
              {mode === "room"
                ? <RoomResult room={room} myId={board.myId} answer={answer} guesses={guesses} streak={stats.streak} onNext={nextRound} />
                : (
                  <section className="result">
                    <small>{t.word}</small>
                    <strong>{fixWord(answer)}</strong>
                    <Story word={answer} />
                    <p>{won ? t.tries(guesses.length) : t.nextTime}</p>
                    {fast && <p className="fast">{t.speedBonus}</p>}
                    <button className="primary" onClick={share}>{t.copyResult}</button>
                    <ShareImage guesses={guesses} answer={answer} won={won} streak={stats.streak} />
                    {mode === "daily" ? <Countdown /> : mode === "archive" ? <button className="ghost" onClick={() => { setClosedId(resultId); start("archive"); }}>{t.archiveBack}</button> : <button className="ghost" onClick={() => start("free")}>{t.newWord}</button>}
                    <button className="ghost" onClick={() => { setClosedId(resultId); setTab("challenge"); }}>{t.challengeFriend}</button>
                  </section>
                )}
            </Modal>
          )}
          {mode === "room" && room?.winner ? null : !done ? (
            <>
              {mode === "free" && !game.hinted && (
                <button className="ghost" onClick={() => dispatch({ type: "hint" })}>{t.hintBtn}</button>
              )}
              <div id="kb">
                {t.rows.map(row => (
                  <div key={row} className="kr">
                    {[...row].map(k => <Key key={k} k={k} state={keys[k]} erase={t.erase} onPress={press} />)}
                  </div>
                ))}
              </div>
              <button id="enter" onClick={() => press("Enter")}><span aria-hidden="true">✓</span> {t.enter}</button>
            </>
          ) : null}
          {mode !== "room" && (
            <div className="playcards">
              <button onClick={() => { setChOnly("room"); setTab("challenge"); }}>
                <span className="pi" aria-hidden="true">🤝</span><b>{t.nav.cardChallenge}</b><small>{t.nav.cardChallengeSub}</small>
              </button>
              <button onClick={() => { setChOnly("duel"); setTab("challenge"); }}>
                <span className="pi" aria-hidden="true">⚔️</span><b>{t.nav.cardDuel}</b><small>{t.nav.cardDuelSub}</small>
              </button>
            </div>
          )}
          </div>
          </>}
        </>
      )}
    {fresh.length > 0 && <Toast ids={fresh} onDone={clearFresh} />}
    </main>
    <nav className="bnav" aria-label={t.title}>
      <div className="bnav-in">
        {[
          ["game", t.tabGame, <><rect x="3" y="3" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" /></>],
          ["leaders", t.tabLeaders, <><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" /></>],
          ["friends", t.fr.tab, <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.2c2.9.2 5 2.4 5 5.3" /></>],
          ["settings", t.tabSettings, <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></>],
        ].map(([id, label, icon]) => (
          <button key={id} aria-current={tab === id || (id === "game" && tab === "challenge") ? "page" : undefined} onClick={() => setTab(tab === id && id !== "game" ? "game" : id)}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
            <span>{label}</span>
          </button>
        ))}
      </div>
    </nav>

    </LangContext.Provider>
  );
}
