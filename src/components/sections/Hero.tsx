import { MotionOffer } from "@/components/Switches";
import { site } from "@/lib/site";

export function Hero() {
  return (
    <section className="hero" id="top" data-shot="hero" aria-labelledby="hero-title">
      <div className="hero__row">
        <p className="hero__line">
          Generative AI engineer. I build LLM agents, RAG systems and document intelligence that hold up in production.
        </p>
        <div className="hero__side">
          <div className="btns">
            <a className="btn btn--fill" href="#work">
              See my work
            </a>
            <a className="btn" href={`mailto:${site.email}`}>
              Email me
            </a>
          </div>
          <MotionOffer />
        </div>
      </div>
      <h1 className="hero__title" id="hero-title">
        <span>Chandrashekhar</span> <span>Chaudhari</span>
      </h1>
    </section>
  );
}
