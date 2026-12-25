"use client";

import { useState } from "react";
import { site } from "@/lib/site";

type Status = "idle" | "sending" | "sent" | "error";

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus("sending");
    setErrors({});
    setMessage("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; errors?: Record<string, string> };
      if (res.ok && json.ok) {
        setStatus("sent");
        form.reset();
        return;
      }
      if (json.errors) setErrors(json.errors);
      setMessage(json.error ?? "Check the highlighted fields.");
      setStatus("error");
    } catch {
      setMessage("The message couldn't be sent. Email me directly at");
      setStatus("error");
    }
  }

  const err = (name: string) =>
    errors[name] ? (
      <p id={`${name}-err`} className="form__err">
        {errors[name]}
      </p>
    ) : null;

  return (
    <section className="shot shot--left" id="contact" data-shot="contact" aria-labelledby="contact-title">
      <div className="copy">
        <h2 className="title title--xl" id="contact-title">
          Let&apos;s talk
        </h2>
        <p className="lead">
          Hiring for an AI or LLM engineering role? Write to me and I&apos;ll reply within one business day.
        </p>
        <p className="contact__links">
          <a className="link" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          <a className="link" href={site.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a className="link" href={site.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </p>
          <div>
            {status === "sent" ? (
              <div role="status" className="form__sent">
                <b>Message sent.</b>
                <p>Thanks. I&apos;ll reply to the email address you gave.</p>
                <button type="button" onClick={() => setStatus("idle")} className="link">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="form" aria-label="Send a message">
                <div className="form__row">
                  <div>
                    <label htmlFor="name">Name</label>
                    <input
                      id="name"
                      name="name"
                      autoComplete="name"
                      required
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "name-err" : undefined}
                      className="input"
                    />
                    {err("name")}
                  </div>
                  <div>
                    <label htmlFor="email">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "email-err" : undefined}
                      className="input"
                    />
                    {err("email")}
                  </div>
                </div>
                <div>
                  <label htmlFor="company">
                    Company <em>(optional)</em>
                  </label>
                  <input id="company" name="company" autoComplete="organization" className="input" />
                </div>
                <div>
                  <label htmlFor="message">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    required
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? "message-err" : undefined}
                    className="input"
                  />
                  {err("message")}
                </div>
                {/* Honeypot field, hidden from people and assistive tech. */}
                <div aria-hidden="true" style={{ position: "absolute", left: -9999, width: 0, height: 0, overflow: "hidden" }}>
                  <label>
                    Website
                    <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <div aria-live="polite">
                  {status === "error" && message ? (
                    <p className="form__err">
                      {message}{" "}
                      <a className="link" href={`mailto:${site.email}`}>
                        {site.email}
                      </a>
                    </p>
                  ) : null}
                </div>
                <div>
                  <button type="submit" disabled={status === "sending"} className="btn btn--fill">
                    {status === "sending" ? "Sending…" : "Send message"}
                  </button>
                </div>
              </form>
            )}
          </div>
      </div>
    </section>
  );
}
