import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// الموقع بيننشر على https://muathkefayah.github.io/KhammenPal/
export default defineConfig({
  base: "/KhammenPal/",
  plugins: [react()],
  build: { target: "es2020", chunkSizeWarningLimit: 900 },
});
