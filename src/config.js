export const SIZES={sm:"87.5%",md:"100%",lg:"118%"};

export const FIREBASE={apiKey:"AIzaSyAGx-1ZAFTDngrz-wSfbbuAD0_dIEERZjA",authDomain:"khammen-be92e.firebaseapp.com",projectId:"khammen-be92e",storageBucket:"khammen-be92e.firebasestorage.app",messagingSenderId:"738352573213",appId:"1:738352573213:web:5eb57cbf7a5b4126bdcff4"};


// مفتاح reCAPTCHA v3 (Site key) من Firebase ← App Check. اتركه فاضي لحد ما تسجّل التطبيق.
export const APPCHECK_KEY="6Ld4o0YuAAAAAPDQdi148zqhJkJe_-LmbeedXvwr";


// UID حساب المشرف (مش سري). لازم يكون نفس الـ UID في قواعد Firestore.
export const ADMIN_UID = "P3GmGVsaRFNEWHsURRJLBJSgqzV2";


export const VAPID_PUBLIC = "BE_2rWn8IJnpkYpOkQ3u2wQtIaWsDkyasBWIqtiL8286qGDka-YZE3IvdjGcKhakrWlMH3HzwpyNWV6rf8doUeQ";

// تذكير كلمة اليوم (Web Push). false = مخفي.
export const ENABLE_REMINDER = true;

// إعادة ضبط البيانات المحلية: غيّر الرقم (1 ← 2 ...) وكل لاعب بينمسح تقدّمه المحلي مرة وحدة عند أول فتح.
// بتنفعك بعد ما تفضّي Firestore عشان ما ترجع النقاط القديمة. الإعدادات (الثيم/اللغة) بتضل.
export const RESET_EPOCH = 1;
