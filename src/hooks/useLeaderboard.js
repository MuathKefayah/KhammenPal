import React, { useEffect, useRef, useState } from "react";
import { ADMIN_UID, APPCHECK_KEY, FIREBASE } from "../config.js";
import { store } from "../lib/game.js";
import { inMonth, inWeek, monthNo, monthPts, weekNo, weekPts } from "../lib/misc.js";

export function useLeaderboard(results) {
  const [state, setState] = useState({ players: [], weekly: [], monthly: [], champs: [], friendIds: [], friendProfiles: [], mine: null, myId: null, ready: false, error: "" });
  const save = useRef(null);
  const feedback = useRef(null);
  const attempted = useRef(new Set());
  const rooms = useRef(null);
  const authApi = useRef(null);
  const adminApi = useRef(null);
  const supportSend = useRef(null);
  const friendsApi = useRef(null);
  const friendIds = useRef([]);
  const progressApi = useRef(null);
  const pushApi = useRef(null);
  const patch = p => setState(s => ({ ...s, ...p }));

  useEffect(() => {
    let unsubscribe, cancelled = false;
    const fail = () => patch({ ready: false, error: "unavailable" });
    (async () => {
      const [A, U, F] = await Promise.all([import("firebase/app"), import("firebase/auth"), import("firebase/firestore")]);
      const app = A.initializeApp(FIREBASE);
      // App Check: يتفعّل لما تحط مفتاح reCAPTCHA v3 في data.js (APPCHECK_KEY)
      if (typeof APPCHECK_KEY === "string" && APPCHECK_KEY) {
        try {
          const AC = await import("firebase/app-check");
          AC.initializeAppCheck(app, { provider: new AC.ReCaptchaV3Provider(APPCHECK_KEY), isTokenAutoRefreshEnabled: true });
        } catch {}
      }
      const auth = U.getAuth(app);
      await auth.authStateReady?.();
      const user = auth.currentUser ?? (await U.signInAnonymously(auth)).user;
      const myId = user.uid;
      authApi.current = {
        signIn: (email, pass) => U.signInWithEmailAndPassword(auth, email, pass),
        signOut: () => U.signOut(auth),
        link: async (email, pass, name) => {
          const d = F.getFirestore(app), ref = F.doc(d, "usernames", name.toLowerCase());
          const taken = await F.getDoc(ref);
          if (taken.exists() && taken.data().uid !== myId) throw { code: "kk/name-taken" };
          await U.linkWithCredential(auth.currentUser, U.EmailAuthProvider.credential(email, pass));
          await auth.currentUser.getIdToken(true);
          try { await U.updateProfile(auth.currentUser, { displayName: name }); } catch {}
          try { await F.setDoc(ref, { uid: myId }); } catch {}
        },
        reset: email => U.sendPasswordResetEmail(auth, email),
        setName: async name => {
          const d = F.getFirestore(app), ref = F.doc(d, "usernames", name.toLowerCase());
          const taken = await F.getDoc(ref);
          if (taken.exists() && taken.data().uid !== myId) throw { code: "kk/name-taken" };
          await U.updateProfile(auth.currentUser, { displayName: name });
          try { await F.setDoc(ref, { uid: myId }); } catch {}
        },
      };
      patch({ account: { anon: user.isAnonymous, email: user.email || "", name: user.displayName || "" } });
      if (cancelled) return;
      const db = F.getFirestore(app);
      save.current = data => F.setDoc(F.doc(db, "players", myId), data);
      feedback.current = data => F.addDoc(F.collection(db, "feedback"), { ...data, uid: myId, at: Date.now() });
      const loadProfiles = async ids => {
        const list = await Promise.all(ids.map(async id => {
          try { const s = await F.getDoc(F.doc(db, "players", id)); return s.exists() ? { ...s.data(), id } : { id, name: "—", points: 0, weekScore: 0, monthScore: 0, missing: true }; }
          catch { return null; }
        }));
        patch({ friendProfiles: list.filter(Boolean), friendIds: ids });
      };
      const saveIds = async ids => { friendIds.current = ids; await F.setDoc(F.doc(db, "friends", myId), { ids }); await loadProfiles(ids); };
      friendsApi.current = {
        load: async () => {
          try {
            const s = await F.getDoc(F.doc(db, "friends", myId));
            friendIds.current = s.exists() ? (s.data().ids || []) : [];
            await loadProfiles(friendIds.current);
          } catch {}
        },
        add: async id => {
          if (id === myId || friendIds.current.includes(id)) return true;
          if (friendIds.current.length >= 50) return false;
          await saveIds([...friendIds.current, id]);
          // صداقة متبادلة: بنضيفك عند صاحب الدعوة كمان
          F.setDoc(F.doc(db, "friends", id), { ids: F.arrayUnion(myId) }, { merge: true }).catch(() => {});
          return true;
        },
        remove: async id => {
          await saveIds(friendIds.current.filter(x => x !== id));
          F.setDoc(F.doc(db, "friends", id), { ids: F.arrayRemove(myId) }, { merge: true }).catch(() => {});
        },
        profile: async id => { try { const s = await F.getDoc(F.doc(db, "players", id)); return s.exists() ? { ...s.data(), id } : null; } catch { return null; } },
      };
      friendsApi.current.load();
      progressApi.current = user.isAnonymous ? null : {
        push: data => F.setDoc(F.doc(db, "progress", myId), { data, at: Date.now() }),
        pull: async () => { const s = await F.getDoc(F.doc(db, "progress", myId)); return s.exists() ? s.data().data : null; },
      };
      pushApi.current = {
        save: (sub, lang) => F.setDoc(F.doc(db, "push", myId), { sub: JSON.stringify(sub), lang, at: Date.now() }),
        remove: () => F.deleteDoc(F.doc(db, "push", myId)),
      };
      patch({ progressReady: true });
      supportSend.current = data => F.addDoc(F.collection(db, "supports"), { ...data, uid: myId, at: Date.now(), confirmed: false });
      if (user.uid === ADMIN_UID) {
        const live = (name, cb) => F.onSnapshot(
          F.query(F.collection(db, name), F.orderBy("at", "desc"), F.limit(300)),
          snap => cb(snap.docs.map(d => ({ ...d.data(), id: d.id }))), err => cb(null, err?.code || String(err)));
        adminApi.current = {
          feedback: cb => live("feedback", cb),
          supports: cb => live("supports", cb),
          patch: (name, id, data) => F.updateDoc(F.doc(db, name, id), data),
          remove: (name, id) => F.deleteDoc(F.doc(db, name, id)),
        };
        patch({ admin: true });
      }
      const roomRef = id => F.doc(db, "rooms", id);
      const cn = k => (k === "duel" ? "duels" : "rooms");
      const ref = (id, k) => F.doc(db, cn(k), id);
      rooms.current = {
        create: (data, k) => F.addDoc(F.collection(db, cn(k)), { ...data, host: myId, round: 1, winner: null, at: Date.now() }).then(r => r.id),
        watch: (id, onData, onError, k) => F.onSnapshot(ref(id, k), s => onData(s.exists() ? { ...s.data(), id } : null), onError),
        claim: (id, winner, k) => k === "duel"
          ? F.runTransaction(db, async tx => { const s = await tx.get(ref(id, k)); if (s.exists() && !s.data().winner) tx.update(ref(id, k), { winner }); })
          : F.updateDoc(ref(id, k), { winner }),
        next: (id, data, k) => F.updateDoc(ref(id, k), { ...data, winner: null }),
        patch: (id, data, k) => F.updateDoc(ref(id, k), data),
      };
      // نحمّل أول 50 لاعب بس، ومستندنا نحنا لحالو
      const top = F.query(F.collection(db, "players"), F.orderBy("points", "desc"), F.limit(50));
      const stopTop = F.onSnapshot(top, snap => {
        const players = snap.docs.map(d => ({ ...d.data(), id: d.id }));
        setState(s => ({ ...s, players, myId, online: true }));
      }, fail);
      const mo = F.query(F.collection(db, "players"), F.orderBy("monthScore", "desc"), F.limit(50));
      const stopMo = F.onSnapshot(mo, snap => {
        setState(s => ({ ...s, monthly: snap.docs.map(d => ({ ...d.data(), id: d.id })).filter(inMonth) }));
      }, () => {});
      const ch = F.query(F.collection(db, "champions"), F.orderBy("m", "desc"), F.limit(6));
      const stopCh = F.onSnapshot(ch, snap => setState(s => ({ ...s, champs: snap.docs.map(d => d.data()) })), () => {});
      // تسجيل بطل الشهر الماضي (مرة وحدة، أول واحد يفتح اللعبة بالشهر الجديد)
      (async () => {
        try {
          const prev = monthNo() - 1, cref = F.doc(db, "champions", String(prev));
          if ((await F.getDoc(cref)).exists()) return;
          const q = F.query(F.collection(db, "players"), F.where("monthScore", ">=", prev * 10000), F.where("monthScore", "<", (prev + 1) * 10000), F.orderBy("monthScore", "desc"), F.limit(1));
          const top = (await F.getDocs(q)).docs[0];
          if (!top) return;
          const d = top.data();
          await F.setDoc(cref, { m: prev, uid: top.id, name: String(d.name || "").slice(0, 20), points: d.monthScore % 10000 });
        } catch {}
      })();
      const wk = F.query(F.collection(db, "players"), F.orderBy("weekScore", "desc"), F.limit(50));
      const stopWk = F.onSnapshot(wk, snap => {
        setState(s => ({ ...s, weekly: snap.docs.map(d => ({ ...d.data(), id: d.id })).filter(inWeek) }));
      }, () => {});
      const stopMe = F.onSnapshot(F.doc(db, "players", myId), snap => {
        const mine = snap.exists() ? { ...snap.data(), id: myId } : null;
        setState(s => ({ ...s, mine, myId, ready: s.ready || !!mine || !snap.metadata?.fromCache }));
      }, fail);
      unsubscribe = () => { stopTop(); stopWk(); stopMo(); stopCh(); stopMe(); };
    })().catch(fail);
    return () => { cancelled = true; unsubscribe?.(); };
  }, []);

  const me = state.mine;

  useEffect(() => {
    if (!state.ready || !me) return;
    const next = results.find(r => (!r.uid || r.uid === state.myId) && !attempted.current.has(r.id)
      && !(r.daily ? me.lastDay >= r.day : (store.get("kk-done") ?? []).includes(r.id)));
    if (!next) return;
    attempted.current.add(next.id);
    const { id, ...data } = me;
    const gain = next.won ? 7 - next.tries + (next.fast ? 1 : 0) : 0;
    save.current({
      ...data,
      points: me.points + gain,
      weekScore: weekNo() * 1000 + Math.min(999, weekPts(me) + gain),
      monthScore: monthNo() * 10000 + Math.min(9999, monthPts(me) + gain),
      wins: me.wins + (next.won ? 1 : 0),
      played: me.played + 1,
      lastDay: next.daily ? next.day : me.lastDay,
    }).then(() => {
      if (!next.daily) store.set("kk-done", [...(store.get("kk-done") ?? []), next.id]);
    }).catch(() => { attempted.current.delete(next.id); patch({ error: "saveFail" }); });
  }, [state.ready, state.myId, me, results]);

  const uname = state.account && !state.account.anon ? state.account.name : "";
  const synced = useRef("");
  useEffect(() => {
    if (!state.ready || !uname || !save.current || synced.current === uname) return;
    if (me && me.name === uname) { synced.current = uname; return; }
    synced.current = uname;
    const { id, ...data } = me ?? {};
    save.current({ points: 0, wins: 0, played: 0, lastDay: 0, weekScore: 0, monthScore: 0, ...data, name: uname })
      .catch(() => { synced.current = ""; });
  }, [state.ready, uname, me]);

  const join = name => {
    const { id, ...data } = me ?? {};
    return save.current({ points: 0, wins: 0, played: 0, lastDay: 0, weekScore: 0, monthScore: 0, ...data, name })
      .catch(() => patch({ error: "nameFail" }));
  };

  const send = data => feedback.current
    ? feedback.current(data)
    : Promise.reject(new Error("offline"));

  return { ...state, me, join, send, rooms: rooms.current, authApi: authApi.current, adminApi: adminApi.current, sendSupport: supportSend.current, progress: progressApi.current, friends: friendsApi.current, push: pushApi.current };
}
