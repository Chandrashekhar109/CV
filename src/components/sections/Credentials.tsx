import { certifications, education } from "@/lib/content";

export function Credentials() {
  return (
      <section className="shot shot--center" id="credentials" data-shot="credentials" aria-labelledby="cred-title">
        <div className="sheet">
          <h2 className="title" id="cred-title">
            Credentials
          </h2>
          <ul className="certs" id="certifications">
            {certifications.map((c) => (
              <li key={c.name}>
                <span className="certs__name">{c.name}</span>
                <span>{c.issuer}</span>
                <a className="link" href={c.href} target="_blank" rel="noopener noreferrer" aria-label={`Verify ${c.name}`}>
                  Verify
                </a>
              </li>
            ))}
            <li>
              <span className="certs__name">{education.degree}</span>
              <span>
                {education.school}, {education.year}
              </span>
            </li>
          </ul>
        </div>
      </section>
  );
}
