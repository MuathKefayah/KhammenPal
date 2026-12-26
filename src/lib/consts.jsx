export const FLAGS = {
  ar: <svg viewBox="0 0 24 16"><rect width="24" height="5.34" fill="#111" /><rect y="5.33" width="24" height="5.34" fill="#fff" /><rect y="10.66" width="24" height="5.34" fill="#007a3d" /><path d="M0 0l10.5 8L0 16z" fill="#ce1126" /></svg>,
  en: <svg viewBox="0 0 60 40"><rect width="60" height="40" fill="#012169" /><path d="M0 0l60 40M60 0L0 40" stroke="#fff" strokeWidth="8" /><path d="M0 0l60 40M60 0L0 40" stroke="#c8102e" strokeWidth="3" /><path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" /><path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="8" /></svg>,
  tr: <svg viewBox="0 0 24 16"><rect width="24" height="16" fill="#e30a17" /><circle cx="9" cy="8" r="4" fill="#fff" /><circle cx="10.2" cy="8" r="3.2" fill="#e30a17" /><polygon points="16.22,7.47 15.25,8.21 15.60,9.38 14.60,8.68 13.60,9.38 13.95,8.21 12.98,7.47 14.20,7.45 14.60,6.30 15.00,7.45" fill="#fff" /></svg>,
  es: <svg viewBox="0 0 24 16"><rect width="24" height="16" fill="#aa151b" /><rect y="4" width="24" height="8" fill="#f1bf00" /></svg>,
};

export const MAX_FREEZE = 2;


// ---------- الأوسمة ----------
export const ACH = [
  { id: "first", icon: "🌱", test: s => s.wins >= 1, n: { ar: ["أول فوز", "حليت أول كلمة"], en: ["First win", "Solved your first word"], tr: ["İlk galibiyet", "İlk kelimeyi çözdün"], es: ["Primera victoria", "Resolviste tu primera palabra"] } },
  { id: "one", icon: "🎯", test: s => s.oneShot >= 1, n: { ar: ["ضربة معلّم", "حليتها من أول محاولة"], en: ["Bullseye", "Solved it on the first try"], tr: ["Tam isabet", "İlk denemede çözdün"], es: ["En el blanco", "La resolviste al primer intento"] } },
  { id: "hard", icon: "💀", test: s => (s.hard || 0) >= 1, n: { ar: ["قلب حديد", "فزت بالوضع الصعب"], en: ["Iron nerve", "Won in hard mode"], tr: ["Çelik sinir", "Zor modda kazandın"], es: ["Nervios de acero", "Ganaste en modo difícil"] } },
  { id: "fast", icon: "⚡", test: s => s.fast >= 1, n: { ar: ["برق", "حليت كلمة اليوم بأقل من دقيقتين"], en: ["Lightning", "Solved the daily word in under 2 minutes"], tr: ["Şimşek", "Günün kelimesini 2 dakikadan kısa sürede çözdün"], es: ["Rayo", "Palabra del día en menos de 2 minutos"] } },
  { id: "s3", icon: "🔥", test: s => s.best >= 3, n: { ar: ["3 أيام ورا بعض", "سلسلة 3 أيام"], en: ["3-day streak", "Three days in a row"], tr: ["3 gün üst üste", "Üç gün arka arkaya"], es: ["Racha de 3 días", "Tres días seguidos"] } },
  { id: "s7", icon: "🌟", test: s => s.best >= 7, n: { ar: ["أسبوع كامل", "سلسلة 7 أيام"], en: ["Full week", "Seven days in a row"], tr: ["Bir hafta", "Yedi gün arka arkaya"], es: ["Semana completa", "Siete días seguidos"] } },
  { id: "s30", icon: "👑", test: s => s.best >= 30, n: { ar: ["شهر بدون انقطاع", "سلسلة 30 يوم"], en: ["Unstoppable", "Thirty days in a row"], tr: ["Durdurulamaz", "Otuz gün arka arkaya"], es: ["Imparable", "Treinta días seguidos"] } },
  { id: "room1", icon: "🏆", test: s => s.roomWins >= 1, n: { ar: ["بطل التحدّي", "فزت بتحدّي مع صحابك"], en: ["Challenge winner", "Won a friends challenge"], tr: ["Meydan okuma galibi", "Bir arkadaş meydan okumasını kazandın"], es: ["Ganador del reto", "Ganaste un reto con amigos"] } },
  { id: "room5", icon: "🥇", test: s => s.roomWins >= 5, n: { ar: ["سيّد التحدّيات", "فزت بـ 5 تحدّيات"], en: ["Challenge master", "Won 5 challenges"], tr: ["Meydan okuma ustası", "5 meydan okuma kazandın"], es: ["Maestro de retos", "Ganaste 5 retos"] } },
  { id: "poly", icon: "🌍", test: s => Object.keys(s.langs).length >= 2, n: { ar: ["متعدد اللغات", "فزت بلغتين مختلفتين"], en: ["Polyglot", "Won in two languages"], tr: ["Çok dilli", "İki dilde kazandın"], es: ["Políglota", "Ganaste en dos idiomas"] } },
  { id: "explore", icon: "🧭", test: s => Object.keys(s.cats).length >= 5, n: { ar: ["مستكشف", "فزت بـ 5 أقسام مختلفة"], en: ["Explorer", "Won in 5 different categories"], tr: ["Kâşif", "5 farklı kategoride kazandın"], es: ["Explorador", "Ganaste en 5 categorías"] } },
  { id: "w25", icon: "💎", test: s => s.wins >= 25, n: { ar: ["خبير", "حليت 25 كلمة"], en: ["Expert", "Solved 25 words"], tr: ["Uzman", "25 kelime çözdün"], es: ["Experto", "Resolviste 25 palabras"] } },
  { id: "w100", icon: "🏅", test: s => s.wins >= 100, n: { ar: ["أسطورة", "حليت 100 كلمة"], en: ["Legend", "Solved 100 words"], tr: ["Efsane", "100 kelime çözdün"], es: ["Leyenda", "Resolviste 100 palabras"] } },
];


export const FLAG = /[\u{1F1E6}-\u{1F1FF}]+|\s*\p{Extended_Pictographic}+/gu;


// القيم المخزنة ثابتة عشان تطابق قواعد Firestore
export const TYPES = ["مشكلة", "اقتراح", "كلمة جديدة"];


// ---------- حفظ التقدّم بحساب ----------
export const SYNC_KEY = /^(kk-stats|kk-ach|kk-done|kk-settings2|kk-daily2.*|kk-arch-.*)$/;
