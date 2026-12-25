"use client";

import { useEffect, useRef } from "react";
import { experience, skillClusters } from "@/lib/content";
import { currentTheme, THEME_EVENT, type Theme } from "@/lib/theme";
import type { FilmHandle } from "./engine";
import { MOTION_EVENT, motionOn } from "./state";

/** The full-screen film behind the page. Falls back to a still gradient without WebGL. */
export function Film() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let handle: FilmHandle | null = null;
    let gone = false;
    const onTheme = (e: Event) => handle?.setTheme((e as CustomEvent<Theme>).detail);
    const onMotion = (e: Event) => handle?.setMotion((e as CustomEvent<boolean>).detail);

    (async () => {
      try {
        const font = getComputedStyle(document.documentElement).getPropertyValue("--font-title").trim() || "sans-serif";
        const [{ createFilm }] = await Promise.all([import("./engine"), document.fonts.load(`800 100px ${font.split(",")[0]}`, "RAG 2025")]);
        if (gone) return;
        handle = createFilm(canvas, {
          theme: currentTheme(),
          motion: motionOn(),
          font,
          skills: skillClusters.map((s) => s.short),
          years: experience.map((r) => r.period.match(/\d{4}/)?.[0] ?? ""),
        });
        canvas.classList.add("is-ready");
      } catch (err) {
        console.warn("3D scene unavailable, showing the still background.", err);
      }
    })();

    window.addEventListener(THEME_EVENT, onTheme);
    window.addEventListener(MOTION_EVENT, onMotion);
    return () => {
      gone = true;
      window.removeEventListener(THEME_EVENT, onTheme);
      window.removeEventListener(MOTION_EVENT, onMotion);
      handle?.dispose();
    };
  }, []);

  return (
    <div className="film" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
