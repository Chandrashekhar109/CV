"use client";

import { useEffect, useState } from "react";
import { MOTION_EVENT, motionOn, setMotion } from "@/film/state";
import { currentTheme, setTheme, THEME_EVENT, type Theme } from "@/lib/theme";

export function ThemeSwitch() {
  const [theme, set] = useState<Theme>("dark");
  useEffect(() => {
    set(currentTheme());
    const on = (e: Event) => set((e as CustomEvent<Theme>).detail);
    window.addEventListener(THEME_EVENT, on);
    return () => window.removeEventListener(THEME_EVENT, on);
  }, []);
  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className="switch" onClick={() => setTheme(next)}>
      {next === "light" ? "Day" : "Night"}
      <span className="sr-only"> theme</span>
    </button>
  );
}

function useMotion() {
  const [on, set] = useState(true);
  useEffect(() => {
    set(motionOn());
    const l = (e: Event) => set((e as CustomEvent<boolean>).detail);
    window.addEventListener(MOTION_EVENT, l);
    return () => window.removeEventListener(MOTION_EVENT, l);
  }, []);
  return on;
}

export function MotionSwitch() {
  const on = useMotion();
  return (
    <button type="button" className="switch" onClick={() => setMotion(!on)}>
      {on ? "Pause motion" : "Play motion"}
    </button>
  );
}

/** Shown in the opening shot only to visitors whose system has animation turned off. */
export function MotionOffer() {
  const on = useMotion();
  if (on) return null;
  return (
    <p className="offer">
      Your device has animations turned off, so you&apos;re seeing still shots.
      <button type="button" className="link" onClick={() => setMotion(true)}>
        Play motion
      </button>
    </p>
  );
}
