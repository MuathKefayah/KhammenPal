import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
const m = f => path.resolve("tools/mocks", f);
export default defineConfig({
  base: "/",
  plugins: [react()],
  resolve: { alias: { "firebase/app-check": m("app-check.js"), "firebase/app": m("app.js"), "firebase/auth": m("auth.js"), "firebase/firestore": m("firestore.js") } },
  build: { outDir: "/tmp/kpal-test", emptyOutDir: true },
});
