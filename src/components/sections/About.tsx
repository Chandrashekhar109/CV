export function About() {
  return (
    <>
      <section className="shot shot--left" id="about" data-shot="hall" aria-labelledby="about-title">
        <div className="copy copy--deep">
          <h2 className="title" id="about-title">
            I started in server rooms.
          </h2>
          <p className="lead">
            For three years I kept Windows and Linux systems running for people who only noticed when they stopped. Then
            I wrote Python, then I worked in data, and since 2025 I’ve built AI.
          </p>
          <p>
            I still design for what happens at 2 a.m. Validation, retries, tracing and human review go into the first
            version.
          </p>
        </div>
      </section>

      <section className="shot shot--right" data-shot="numbers" aria-label="In numbers">
        <div className="copy copy--deep">
          <dl className="facts">
            <div>
              <dt>30%</dt>
              <dd>fewer hallucinated answers on my RAG assistant, measured with RAGAS</dd>
            </div>
            <div>
              <dt>8+</dt>
              <dd>years across infrastructure, Python, data and AI</dd>
            </div>
            <div>
              <dt>5</dt>
              <dd>AI certifications, covering Azure, Google Cloud and Oracle Cloud</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
