import { experience } from "@/lib/content";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="exp-title">
      <h2 className="sr-only" id="exp-title">
        Experience
      </h2>
      {experience.map((r, i) => (
        <article key={r.company + r.period} className="shot shot--left" data-shot={`role${i}`} aria-labelledby={`role-${i}`}>
          <div className="copy">
            <p className="when">{r.period}</p>
            <h3 className="title" id={`role-${i}`}>
              {r.title}
            </h3>
            <p className="lead">{r.company}</p>
            <p>{r.impact}</p>
            <details className="more" open={i === 0}>
              <summary>What I did there</summary>
              <ul>
                {r.accomplishments.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
              <p className="scene-note">{r.tech.join(", ")}</p>
            </details>
          </div>
        </article>
      ))}
    </section>
  );
}
