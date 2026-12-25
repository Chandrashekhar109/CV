/** Shared page ⇄ film state. Lives outside React so scrolling never re-renders anything. */
export const MOTION_KEY = "motion";
export const MOTION_EVENT = "motion-change";

export const film = {
  /** Skill pillar to light, 0–5. */
  skill: 0,
  /** How many times a visitor has worked each project scene. The sets read this every frame. */
  step: { rag: 0, agents: 0, finetune: 0, mlops: 0 } as Record<string, number>,
  /** Lens shift of the current frame: positive when the words are on the left. */
  side: 0,
  poke: () => {},
};

/** Motion is on unless the system asks for less of it; a visitor's own choice always wins. */
export const motionOn = () => !document.documentElement.classList.contains("still");

export function setMotion(on: boolean) {
  document.documentElement.classList.toggle("still", !on);
  try {
    localStorage.setItem(MOTION_KEY, on ? "on" : "off");
  } catch {}
  window.dispatchEvent(new CustomEvent<boolean>(MOTION_EVENT, { detail: on }));
}
