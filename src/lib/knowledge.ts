// Knowledge base for the on-page "Ask my AI" console.
// Retrieval is a small keyword-scoring search that runs entirely in the browser. Answers are
// written from the resume, so nothing is generated or invented at runtime.

export type Source = { label: string; href: string };
export type Entry = { id: string; keywords: string[]; answer: string; sources: Source[] };

export const suggestions = [
  "What has Chandrashekhar built with RAG?",
  "Agentic AI experience?",
  "Cloud certifications?",
  "Why should we hire Chandrashekhar?",
  "What's the current role?",
];

export const knowledge: Entry[] = [
  {
    id: "rag",
    keywords: ["rag", "retrieval", "search", "hallucination", "qdrant", "vector", "embedding", "ragas", "knowledge", "document q", "chunk", "rerank", "citation"],
    answer:
      "Chandrashekhar built an enterprise RAG knowledge assistant over PDFs and policy documents. It uses hybrid BM25 + embedding search in Qdrant, cross-encoder reranking and source-cited answers. RAGAS evaluation guided chunking and prompt changes that cut hallucinations by 30%. It ships as a containerised FastAPI service on GCP Cloud Run with streaming, caching and token-cost logging.",
    sources: [
      { label: "RAG case study", href: "#rag" },
      { label: "Skills", href: "#skills" },
    ],
  },
  {
    id: "agents",
    keywords: ["agent", "agentic", "multi-agent", "langgraph", "mcp", "tool", "function calling", "supervisor", "orchestration", "autonomous", "human-in-the-loop"],
    answer:
      "Chandrashekhar designed a supervisor–worker multi-agent system in LangGraph. It reads purchase orders and invoices, validates them against a database through MCP tools and drafts follow-up emails. Every outbound message passes a human approval step, with bounded retries, guardrails on tool arguments and full LangSmith tracing for debugging and cost control.",
    sources: [
      { label: "Multi-agent case study", href: "#agents" },
      { label: "Skills", href: "#skills" },
    ],
  },
  {
    id: "current",
    keywords: ["current", "now", "today", "vinayaka", "gemini", "ocr", "json", "extraction", "document intelligence", "job", "role", "working", "present"],
    answer:
      "Since July 2025 Chandrashekhar has been an AI Engineer at Vinayaka Services. The work there includes multimodal Gemini pipelines that turn scanned reports and images into validated, structured JSON, removing manual data entry. Chandrashekhar also designs structured-output strategies with schema validation and retries, builds REST-connected workflow tools and owns delivery end to end, from requirements to production support.",
    sources: [{ label: "Experience", href: "#experience" }],
  },
  {
    id: "certs",
    keywords: ["certif", "certified", "azure", "oracle", "oci", "google cloud", "gcp", "microsoft", "credential", "badge", "cloud"],
    answer:
      "Five certifications across three cloud AI platforms: Microsoft Azure AI Apps and Agents Developer Associate (2026), OCI 2025 Generative AI Professional, OCI 2025 AI Foundations Associate, Google Cloud Generative AI Leader, and Generative AI with Large Language Models (Coursera).",
    sources: [{ label: "Certifications", href: "#certifications" }],
  },
  {
    id: "finetune",
    keywords: ["fine-tun", "finetun", "fine tun", "lora", "qlora", "peft", "vllm", "open-source", "open source", "hugging face", "llama", "train"],
    answer:
      "Chandrashekhar fine-tuned an open 7–8B model with QLoRA for structured information extraction, tracked runs in MLflow and benchmarked it against the base model and a GPT-class API on accuracy, latency and cost. The model is served with vLLM behind a REST endpoint.",
    sources: [{ label: "Fine-tuning case study", href: "#finetune" }],
  },
  {
    id: "mlops",
    keywords: ["mlops", "forecast", "xgboost", "mlflow", "pipeline", "drift", "ci/cd", "cicd", "github actions", "machine learning", "ml "],
    answer:
      "Chandrashekhar built a demand-forecasting pipeline: XGBoost with seasonality and promotion features, evaluated with MAPE and RMSE against a seasonal-naive baseline on a time-based holdout. Training, the MLflow model registry, CI/CD deployment with GitHub Actions and Docker, and data-drift monitoring are all automated.",
    sources: [{ label: "MLOps case study", href: "#mlops" }],
  },
  {
    id: "experience",
    keywords: ["experience", "years", "background", "career", "history", "journey", "previous", "worked", "senior"],
    answer:
      "8+ years in total: System Engineer (2018–2021), Python Developer (2021–2022), Data Analyst in apparel and manufacturing (2022–2025), and AI Engineer since 2025. Each step added something production AI needs: operations discipline, APIs and parsers, then business-focused analytics.",
    sources: [
      { label: "Career story", href: "#about" },
      { label: "Experience", href: "#experience" },
    ],
  },
  {
    id: "eval",
    keywords: ["eval", "evaluation", "judge", "guardrail", "observability", "tracing", "langsmith", "reliable", "production", "monitor", "pii", "responsible"],
    answer:
      "Reliability is central to Chandrashekhar's work: RAGAS and LLM-as-judge evaluation, LangSmith tracing, guardrails, PII handling, human-in-the-loop review, and cost and latency optimisation. Structured outputs are schema-validated with automatic retries before anything reaches production.",
    sources: [{ label: "Skills", href: "#skills" }],
  },
  {
    id: "stack",
    keywords: ["stack", "tools", "skills", "python", "langchain", "framework", "language", "tech", "sql", "fastapi", "docker", "pytorch"],
    answer:
      "Main stack: Python and SQL; LangChain, LangGraph and LangSmith; Hugging Face Transformers, PEFT and PyTorch; Qdrant and pgvector; FastAPI and Docker; MLflow and vLLM; Gemini, Azure OpenAI, OpenAI and Claude; deployed on Azure AI Foundry, Vertex AI and OCI.",
    sources: [{ label: "Skills", href: "#skills" }],
  },
  {
    id: "why",
    keywords: ["why", "hire", "strength", "fit", "value", "different", "unique", "best"],
    answer:
      "Three reasons. First, 8+ years of engineering means production habits come built in. Second, hands-on depth across agents, RAG, fine-tuning and evaluation. Third, end-to-end ownership from stakeholder requirements to deployment and support, backed by certifications on Azure, Google Cloud and OCI.",
    sources: [{ label: "Career story", href: "#about" }],
  },
  {
    id: "contact",
    keywords: ["contact", "email", "reach", "available", "availability", "linkedin", "location", "where", "remote", "relocat", "interview", "call"],
    answer:
      "Chandrashekhar is based in Surat, India (IST) and open to AI Engineer roles. The fastest route is email at chandrashekhar130697@gmail.com or the contact form below; LinkedIn and GitHub are linked there too.",
    sources: [{ label: "Contact", href: "#contact" }],
  },
  {
    id: "education",
    keywords: ["education", "degree", "college", "university", "physics", "study", "studied", "qualification"],
    answer:
      "Chandrashekhar holds a B.Sc. in Physics from D.K. College, Dumraon (Bihar), 2018, and has continued learning through the Microsoft, Oracle, Google Cloud and Coursera AI certifications.",
    sources: [{ label: "Certifications", href: "#certifications" }],
  },
];

export const fallback: Entry = {
  id: "fallback",
  keywords: [],
  answer:
    "That isn't covered in Chandrashekhar's resume. Try asking about RAG, agents, fine-tuning, MLOps, certifications, the current role or why to hire. Or send the question directly through the contact form.",
  sources: [{ label: "Contact", href: "#contact" }],
};

/** Score each entry by how many of its keywords appear in the query; return the best match and its score. */
export function retrieve(query: string): { entry: Entry; score: number; scanned: number } {
  const q = ` ${query.toLowerCase().replace(/[^\p{L}\p{N}\s/-]/gu, " ")} `;
  let best: Entry = fallback;
  let bestScore = 0;
  for (const e of knowledge) {
    const score = e.keywords.reduce((s, k) => (q.includes(k) ? s + (k.length > 5 ? 2 : 1) : s), 0);
    if (score > bestScore) {
      best = e;
      bestScore = score;
    }
  }
  return { entry: best, score: bestScore, scanned: knowledge.length };
}
