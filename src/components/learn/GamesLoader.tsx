"use client";

import { useEffect } from "react";

type GamesWindow = Window & { DCMGames?: { mount: (el: Element) => void } };
type GamesRoot = HTMLElement & { _dcmStop?: () => void };

/** Lädt die Spielecke (public/games.js) und startet sie im Container mit data-games. */
export function GamesLoader() {
  useEffect(() => {
    const w = window as GamesWindow;
    const el = document.querySelector<GamesRoot>("[data-games]");
    if (!el) return;
    const run = () => w.DCMGames?.mount(el);
    if (w.DCMGames) run();
    else {
      const s = document.createElement("script");
      s.src = "/games.js";
      s.async = true;
      s.onload = run;
      document.body.appendChild(s);
    }
    // Beim Verlassen der Seite laufende Spiele (Tastatur, Animation) beenden
    return () => el._dcmStop?.();
  }, []);
  return null;
}
