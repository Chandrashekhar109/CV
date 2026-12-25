"use client";

import { useEffect, useRef, useState } from "react";
import { MotionSwitch, ThemeSwitch } from "@/components/Switches";
import { site } from "@/lib/site";

const links = [
  { href: "#work", label: "Work" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#credentials", label: "Credentials" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      btn.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`nav${open ? " is-open" : ""}`}>
      <a className="nav__name" href="#top">
        {site.name}
      </a>
      <button ref={btn} type="button" className="switch nav__toggle" aria-expanded={open} aria-controls="nav-panel" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <div className="nav__panel" id="nav-panel">
        <nav aria-label="Primary">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="nav__tools">
          <MotionSwitch />
          <ThemeSwitch />
          <a className="btn btn--sm" href={site.resume} download>
            Résumé
          </a>
        </div>
      </div>
    </header>
  );
}
