import React, { useEffect, useState } from "react";
import { SIZES } from "../config.js";
import { roomParam, store } from "../lib/game.js";

export function useSettings() {
  const [settings, setSettings] = useState(() => ({ theme: "dark", size: "md", lang: "ar", sound: "on", hard: "off", look: "classic", motif: "on", ...store.get("kk-settings2"), ...(roomParam && { lang: roomParam.lang }) }));
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === "auto") delete root.dataset.theme;
    else root.dataset.theme = settings.theme;
    root.dataset.look = settings.look;
    root.dataset.motif = settings.motif;
    root.style.fontSize = SIZES[settings.size];
    store.set("kk-settings2", settings);
  }, [settings]);
  return [settings, patch => setSettings(s => ({ ...s, ...patch }))];
}
