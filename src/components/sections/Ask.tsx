import { AskAI } from "@/components/AskAI";

export function Ask() {
  return (
    <section className="shot shot--center" id="ask-me" data-shot="ask" aria-labelledby="ask-title">
      <div className="sheet sheet--two">
        <div>
          <h2 className="title" id="ask-title">
            Ask my résumé
          </h2>
          <p>
            A small retrieval demo that runs in your browser. It finds the matching passage and links to its source.
            I wrote the answers, so nothing is generated on the fly.
          </p>
        </div>
        <AskAI />
      </div>
    </section>
  );
}
