"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { projects, type Project } from "@/lib/content";
import { site } from "@/lib/site";

/** What the 3D set behind each project is showing. */
const scene: Record<string, string> = {
  rag: "The archive is searched layer by layer, and only the pages that answer the question come forward.",
  agents: "The supervisor hands work to three agents. Everything stops at the ring until a person approves it.",
  finetune: "The dark layers are the frozen base model. The thin lit ones are the LoRA adapters being trained.",
  mlops: "Stone is sales history. Light is the forecast.",
};

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3>{title}</h3>
      <ul>
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

function CaseStudy({ p, onClose, onOpen }: { p: Project; onClose: () => void; onOpen: (p: Project) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const next = projects[(projects.indexOf(p) + 1) % projects.length];

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);
  useEffect(() => {
    // Braces matter: scrollTo returns a promise in newer browsers, and React would call it as a cleanup.
    ref.current?.scrollTo(0, 0);
  }, [p]);

  return (
    <dialog
      ref={ref}
      className="case"
      aria-labelledby="case-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className="case__in">
        <button type="button" className="switch case__close" onClick={() => ref.current?.close()}>
          Close
        </button>
        <h2 className="title" id="case-title">
          {p.name}
        </h2>
        <p className="lead">{p.tagline}</p>
        <div className="case__two">
          <div>
            <h3>The problem</h3>
            <p>{p.problem}</p>
          </div>
          <div>
            <h3>What I built</h3>
            <p>{p.solution}</p>
          </div>
        </div>
        <h3>How it runs</h3>
        <ol className="flow">
          {p.architecture.map((n) => (
            <li key={n.label}>
              <b>{n.label}</b>
              {n.detail}
            </li>
          ))}
        </ol>
        <List title="What changed" items={p.impact} />
        <div className="case__two">
          <List title="What was hard" items={p.challenges} />
          <List title="What I learned" items={p.lessons} />
        </div>
        <h3>Built with</h3>
        <p>{p.tech.join(", ")}</p>
        <div className="btns">
          <button type="button" className="btn btn--fill" onClick={() => onOpen(next)}>
            Next: {next.name}
          </button>
          <button type="button" className="btn" onClick={() => ref.current?.close()}>
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function Projects() {
  const [open, setOpen] = useState<Project | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <div id="work">
      <section className="shot shot--center shot--short" data-shot="work" aria-labelledby="work-title">
        <div className="copy">
          <h2 className="title title--xl" id="work-title">
            Four systems, built end to end
          </h2>
        </div>
      </section>

      {projects.map((p, i) => (
        <article key={p.id} className={`shot shot--hold ${i % 2 ? "shot--right" : "shot--left"}`} data-shot={p.id} aria-labelledby={`p-${p.id}`}>
          <div className="shot__pin">
            <div className="copy">
              <h3 className="title" id={`p-${p.id}`}>
                {p.name}
              </h3>
              <p className="lead">{p.tagline}</p>
              <p>{p.impact[0]}</p>
              <p className="scene-note">{scene[p.id]}</p>
              <div className="btns">
                <button type="button" className="btn btn--fill" onClick={() => setOpen(p)}>
                  Read the case study
                </button>
                {i === projects.length - 1 ? (
                  <a className="btn" href={site.github} target="_blank" rel="noopener noreferrer">
                    More on GitHub
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </article>
      ))}
      {open ? <CaseStudy p={open} onClose={close} onOpen={setOpen} /> : null}
    </div>
  );
}
