export type Theme = "light" | "dark";

export const THEME_KEY = "theme";
export const THEME_EVENT = "theme-change";

const COLORS = { light: "#c3d0d5", dark: "#0b1a24" };

/**
 * Runs before first paint (inlined in <head>). Night is the default theme. Motion follows the
 * system setting ("still" = held shots instead of camera moves). Saved choices win for both.
 */
export const themeInitScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('${THEME_KEY}');if(t==='light'){d.classList.add('light')}var m=document.querySelector('meta[name="theme-color"]');if(m&&t==='light'){m.setAttribute('content','${COLORS.light}')}var v=localStorage.getItem('motion');if(v==='off'||(!v&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)){d.classList.add('still')}}catch(e){}})();`;

export function currentTheme(): Theme {
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

export function setTheme(t: Theme) {
  document.documentElement.classList.toggle("light", t === "light");
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLORS[t]);
  window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: t }));
}
