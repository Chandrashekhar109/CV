"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motionOn } from "@/film/state";
import { retrieve, suggestions, type Entry } from "@/lib/knowledge";

type Phase = "idle" | "searching" | "retrieved" | "streaming" | "done";

/**
 * A small retrieval demo over the résumé. A visitor asks a question; the console shows the
 * search step, then streams a pre-written, grounded answer with links to its sources.
 * Everything runs in the browser and nothing is generated at runtime.
 */
export function AskAI() {
  const [input, setInput] = useState("");
  const [question, setQuestion] = useState("");
  const [entry, setEntry] = useState<Entry | null>(null);
  const [scanned, setScanned] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [shown, setShown] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const ask = useCallback((q: string) => {
    const text = q.trim();
    if (!text) return;
    clear();
    started.current = true;
    const reduce = !motionOn();
    const res = retrieve(text);
    const words = res.entry.answer.split(" ");
    setQuestion(text);
    setInput("");
    setEntry(res.entry);
    setScanned(res.scanned);
    if (reduce) {
      setShown(words.length);
      setPhase("done");
      return;
    }
    setShown(0);
    setPhase("searching");
    timers.current.push(setTimeout(() => setPhase("retrieved"), 650));
    timers.current.push(setTimeout(() => setPhase("streaming"), 1100));
    words.forEach((_, i) => timers.current.push(setTimeout(() => setShown(i + 1), 1100 + i * 30)));
    timers.current.push(setTimeout(() => setPhase("done"), 1100 + words.length * 30 + 60));
  }, []);

  const stop = () => {
    clear();
    if (entry) setShown(entry.answer.split(" ").length);
    setPhase("done");
  };

  // Play one example question when the console first scrolls into view.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || started.current) return;
        io.disconnect();
        const first = suggestions[0];
        if (!motionOn()) return ask(first);
        for (let i = 1; i <= first.length; i++) timers.current.push(setTimeout(() => setInput(first.slice(0, i)), 300 + i * 28));
        timers.current.push(setTimeout(() => ask(first), 300 + first.length * 28 + 300));
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clear();
    };
  }, [ask]);

  const busy = phase === "searching" || phase === "retrieved" || phase === "streaming";
  const words = entry ? entry.answer.split(" ") : [];

  return (
    <div className="ask" ref={box}>
      <div className="ask__log" aria-live="polite" aria-busy={busy}>
        {question ? (
          <div key={question + scanned}>
            <p className="ask__q">{question}</p>
            <ol className="ask__steps" aria-label="Search steps">
              <li className={phase === "searching" ? "is-on" : "is-done"}>
                <span aria-hidden="true">{phase === "searching" ? "›" : "✓"}</span> Searched {scanned} résumé passages
              </li>
              {phase !== "searching" ? (
                <li className={phase === "retrieved" ? "is-on" : "is-done"}>
                  <span aria-hidden="true">{phase === "retrieved" ? "›" : "✓"}</span>{" "}
                  {entry?.id === "fallback" ? "No close match, so here is the short answer" : `Matched “${entry?.sources[0]?.label}”`}
                </li>
              ) : null}
            </ol>
            {phase === "streaming" || phase === "done" ? (
              <div className="ask__a">
                <p>
                  {words.slice(0, shown).join(" ")}
                  {phase === "streaming" ? <span className="ask__caret" aria-hidden="true" /> : null}
                </p>
                {phase === "done" && entry ? (
                  <p className="ask__src">
                    <span>Sources</span>
                    {entry.sources.map((s, i) => (
                      <a key={s.label} href={s.href}>
                        [{i + 1}] {s.label}
                      </a>
                    ))}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : (
          <p className="ask__empty">Pick a question below, or type your own.</p>
        )}
      </div>

      <div className="ask__chips">
        {suggestions.map((s) => (
          <button key={s} type="button" onClick={() => ask(s)} disabled={busy}>
            {s}
          </button>
        ))}
      </div>

      <form
        className="ask__form"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <label htmlFor="ask-input" className="sr-only">
          Ask a question about Chandrashekhar
        </label>
        <input
          id="ask-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about RAG, agents, certifications…"
          autoComplete="off"
        />
        {busy ? (
          <button type="button" className="btn" onClick={stop}>
            Stop
          </button>
        ) : (
          <button type="submit" className="btn btn--fill" disabled={!input.trim()}>
            Ask
          </button>
        )}
      </form>
    </div>
  );
}
