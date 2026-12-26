# خمّن الكلمة — KhammenPal

نفس لعبة Khammen لكن مبنيّة بـ **React 19 + Vite** وكودها مقسّم لموديولات.
بتشارك نفس Firebase (نفس اللاعبين والمتصدّرين والأصدقاء).

- التطوير: `npm install` ثم `npm run dev`
- البناء: `npm run build`
- النشر: أوتوماتيك عبر GitHub Actions عند كل push على `main` (Settings → Pages → Source: GitHub Actions)
- تذكير كلمة اليوم مقفول هون (`ENABLE_REMINDER` في `src/config.js`)؛ شغّال على الموقع القديم بس.
