"use client";

import { useRef, useState } from "react";
import { film } from "@/film/state";
import { skillClusters } from "@/lib/content";

export function Skills() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const c = skillClusters[active];
  const pick = (i: number) => {
    setActive(i);
    film.skill = i;
    film.poke();
  };
  const onKey = (e: React.KeyboardEvent) => {
    const n = skillClusters.length;
    const to = { ArrowDown: active + 1, ArrowRight: active + 1, ArrowUp: active - 1, ArrowLeft: active - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick((to + n) % n);
    tabs.current[(to + n) % n]?.focus();
  };

  return (
    <section className="shot shot--left" id="skills" data-shot="skills" aria-labelledby="skills-title">
      <div className="copy copy--wide">
        <h2 className="title" id="skills-title">
          What I work with
        </h2>
        <div className="tabs" role="tablist" aria-label="Skill areas" onKeyDown={onKey}>
          {skillClusters.map((s, i) => (
            <button
              key={s.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${s.id}`}
              aria-selected={i === active}
              aria-controls="skill-panel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => pick(i)}
            >
              {s.short}
            </button>
          ))}
        </div>
        <div className="skill" role="tabpanel" id="skill-panel" aria-labelledby={`tab-${c.id}`}>
          <p className="lead">{c.summary}</p>
          <p>{c.tech.join(", ")}</p>
          <p className="scene-note">Where I used it: {c.proof}</p>
        </div>
      </div>
    </section>
  );
}
