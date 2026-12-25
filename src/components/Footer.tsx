import { skillClusters } from "@/lib/content";
import { site } from "@/lib/site";

/** End credits, set like the billing block on a film poster. */
export function Footer() {
  return (
    <footer className="credits">
      <p className="credits__block">
        <span>Designed and built by</span> {site.name}{" "}
        {skillClusters.map((s) => (
          <span key={s.id} className="credits__pair">
            <span>{s.short}</span> {s.tech.slice(0, 3).join(", ")}{" "}
          </span>
        ))}
        <span>On location in</span> Surat, India
      </p>
      <p className="credits__foot">
        © {new Date().getFullYear()} {site.name}
        <a className="link" href={site.resume} download>
          Résumé
        </a>
        <a className="link" href="#top">
          Back to the start
        </a>
      </p>
    </footer>
  );
}
