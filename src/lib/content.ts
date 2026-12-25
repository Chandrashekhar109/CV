// All site copy lives here so it can be edited without touching components.
// Every claim is grounded in the resume. Numbers are only those the resume states.

export const heroStats = [
  { value: "8+", label: "years shipping software, data and AI systems" },
  { value: "30%", label: "fewer hallucinations after RAGAS-driven tuning" },
  { value: "5", label: "AI certifications across Microsoft, Oracle and Google" },
  { value: "3", label: "cloud AI platforms: Azure, Google Cloud, OCI" },
];

export const careerPath = [
  {
    version: "v1",
    stage: "System Engineer",
    years: "2018–2021",
    lesson: "Keep systems up for real users, and automate the boring parts.",
    gained: ["Linux", "Networking", "Scripting", "Monitoring"],
  },
  {
    version: "v2",
    stage: "Python Developer",
    years: "2021–2022",
    lesson: "Turn messy documents into clean data with APIs and parsers.",
    gained: ["Python", "REST APIs", "Parsers", "Git"],
  },
  {
    version: "v3",
    stage: "Data Analyst",
    years: "2022–2025",
    lesson: "Work back from the decision a buyer or planner has to make.",
    gained: ["SQL", "Pandas", "Power BI", "MIS automation"],
  },
  {
    version: "v4",
    stage: "AI Engineer",
    years: "2025–now",
    lesson: "Ship LLM systems that are validated, observable and cost-aware.",
    gained: ["Agents", "RAG", "Gemini", "Evals", "LLMOps"],
  },
];

export const strengths = [
  {
    title: "Full-stack AI delivery",
    body: "I take a problem from stakeholder conversation to architecture, prompts, evaluation, deployment and support. You don't need a separate person for each step.",
  },
  {
    title: "Reliability over demos",
    body: "Schema validation, retries, guardrails, tracing and human review are part of my first version, not an afterthought.",
  },
  {
    title: "Business context",
    body: "Three years of analytics in apparel and manufacturing taught me to measure AI by hours saved and decisions improved.",
  },
  {
    title: "Infrastructure instincts",
    body: "A system-engineering background means I think about uptime, Linux, Docker, CI/CD and what happens at 2 a.m.",
  },
];

export const expertise = [
  { title: "Agentic AI", body: "Tool-calling agents with MCP, planning loops and approval gates." },
  { title: "RAG systems", body: "Hybrid BM25 + vector search, cross-encoder reranking, cited answers." },
  { title: "LLM applications", body: "Structured outputs, streaming APIs, caching and token-cost logging." },
  { title: "Multi-agent systems", body: "Supervisor–worker graphs in LangGraph with shared state and retries." },
  { title: "Prompt engineering", body: "Schema-first prompts, few-shot design and regression-tested changes." },
  { title: "AI automation", body: "Python, Apps Script and Playwright workflows that remove manual entry." },
  { title: "GenAI architecture", body: "Choosing between API models, fine-tuning and RAG on cost, latency and accuracy." },
  { title: "Cloud AI platforms", body: "Azure AI Foundry, Vertex AI and Gemini, OCI Generative AI." },
  { title: "Model evaluation", body: "RAGAS, LLM-as-judge and benchmark comparisons against baselines." },
  { title: "AI deployment", body: "Docker, Cloud Run, vLLM serving, MLflow registry, GitHub Actions." },
];

export const stack: { group: string; note: string; items: string[] }[] = [
  {
    group: "LLMs",
    note: "Hosted and open models",
    items: ["Google Gemini", "Azure OpenAI", "OpenAI GPT", "Anthropic Claude", "Open 7–8B models (QLoRA)"],
  },
  {
    group: "Frameworks",
    note: "Orchestration, training, evaluation",
    items: ["LangChain", "LangGraph", "LangSmith", "Hugging Face Transformers", "PEFT (LoRA / QLoRA)", "RAGAS", "PyTorch", "scikit-learn", "XGBoost"],
  },
  {
    group: "Languages",
    note: "Daily drivers",
    items: ["Python", "SQL", "JavaScript", "Google Apps Script", "HTML / CSS"],
  },
  {
    group: "Databases & retrieval",
    note: "Where context comes from",
    items: ["Qdrant", "pgvector", "Embeddings", "BM25 hybrid search", "Cross-encoder reranking"],
  },
  {
    group: "MLOps & LLMOps",
    note: "Keeping models honest",
    items: ["MLflow", "LangSmith tracing", "LLM-as-judge", "Guardrails", "PII handling", "Drift monitoring"],
  },
  {
    group: "Cloud platforms",
    note: "Certified on all three",
    items: ["Azure AI Foundry", "Google Cloud Vertex AI", "Oracle Cloud (OCI)", "GCP Cloud Run"],
  },
  {
    group: "Deployment & integration",
    note: "From notebook to endpoint",
    items: ["Docker", "GitHub Actions CI/CD", "vLLM", "FastAPI", "Flask", "REST APIs & webhooks", "Playwright", "Linux", "Git"],
  },
];

export type Role = {
  title: string;
  company: string;
  period: string;
  summary: string;
  accomplishments: string[];
  impact: string;
  tech: string[];
};

export const experience: Role[] = [
  {
    title: "AI Engineer",
    company: "Vinayaka Services",
    period: "Jul 2025 – Present",
    summary:
      "Builds the company's Generative AI products and owns their delivery, from requirements through production support.",
    accomplishments: [
      "Built multimodal document-intelligence pipelines on Google Gemini that read scanned reports and images and return validated, structured JSON.",
      "Designed structured-output strategies (schema validation, error handling, automatic retries) that made LLM extraction dependable enough for production.",
      "Shipped workflow tools in Python, JavaScript and Apps Script that pull live data over REST APIs, with role-based logins, dashboards and automated alerts.",
      "Added automated reconciliation, anomaly alerts and rule-based planning logic across multi-source data pipelines.",
    ],
    impact: "Removed manual data entry from document-heavy workflows and gave teams live, reconciled data instead of spreadsheets.",
    tech: ["Gemini", "Python", "Structured outputs", "OCR / NLP", "REST APIs", "Apps Script", "JavaScript"],
  },
  {
    title: "Data Analyst",
    company: "CDL Fineshine Private Limited",
    period: "Apr 2025 – Jun 2025",
    summary: "Consolidated operational data into reporting that management reviewed on a fixed cadence.",
    accomplishments: [
      "Cleaned and merged operational data sources into recurring reports and dashboards.",
      "Replaced repetitive Excel preparation with Python scripts.",
    ],
    impact: "Cut manual report-preparation time and made management reviews consistent.",
    tech: ["Python", "Pandas", "Excel", "Dashboards"],
  },
  {
    title: "Data Analyst",
    company: "Vivanta Fashion Pvt Ltd",
    period: "Dec 2022 – Mar 2025",
    summary: "Analytics partner to purchasing and production for an apparel business, over more than two years.",
    accomplishments: [
      "Analysed sales, inventory and production data with SQL, Pandas and Excel.",
      "Built dashboards for stock levels, order status and sales trends used in purchase and production planning.",
      "Automated data collection and weekly and monthly MIS report generation.",
      "Ran data-quality checks and reconciliations across sales and inventory records.",
    ],
    impact: "Faster MIS turnaround and data-backed purchase and production decisions.",
    tech: ["SQL", "Python", "Pandas", "Excel", "Power BI", "Google Sheets"],
  },
  {
    title: "Python Developer",
    company: "Radix HR Solutions Pvt Ltd",
    period: "Oct 2021 – Jun 2022",
    summary: "Automated HR and recruitment workflows with Python services.",
    accomplishments: [
      "Built Python scripts and small web services for candidate data processing and reporting.",
      "Integrated third-party REST APIs and wrote parsers for resumes and candidate records.",
      "Kept code maintainable and documented under Git version control.",
    ],
    impact: "Recruiters spent less time on data handling and more time with candidates.",
    tech: ["Python", "REST APIs", "Parsers", "Flask", "Git"],
  },
  {
    title: "System Engineer",
    company: "Maksat Technologies Pvt Ltd",
    period: "May 2018 – Sep 2021",
    summary: "Kept Windows and Linux infrastructure available for business users.",
    accomplishments: [
      "Installed, configured and maintained systems, networks and user accounts.",
      "Scripted routine administration and monitoring tasks.",
      "Diagnosed hardware, software and network faults.",
    ],
    impact: "Reliable systems for daily operations, and the operational discipline I now apply to AI services.",
    tech: ["Linux", "Windows Server", "Networking", "Shell scripting"],
  },
];

export type Project = {
  id: string;
  name: string;
  tagline: string;
  problem: string;
  solution: string;
  architecture: { label: string; detail: string; kind?: "human" | "store" | "model" }[];
  tech: string[];
  impact: string[];
  challenges: string[];
  lessons: string[];
  link?: string;
};

export const projects: Project[] = [
  {
    id: "rag",
    name: "Enterprise RAG knowledge assistant",
    tagline: "Answers from policy documents and PDFs, with a source for every claim.",
    problem:
      "Teams lose time searching long PDFs and policy documents, and a plain chatbot invents answers that nobody can verify.",
    solution:
      "A document Q&A service that combines keyword and semantic search, reranks results with a cross-encoder, and answers only from retrieved passages with citations.",
    architecture: [
      { label: "Ingest", detail: "PDF parsing, chunking, embeddings" },
      { label: "Qdrant", detail: "Vectors + BM25 index", kind: "store" },
      { label: "Hybrid retrieve", detail: "BM25 + dense, fused" },
      { label: "Rerank", detail: "Cross-encoder top-k" },
      { label: "LLM", detail: "Grounded, cited answer", kind: "model" },
      { label: "FastAPI", detail: "Streaming, cache, cost log" },
    ],
    tech: ["Python", "LangChain", "Qdrant", "FastAPI", "Docker", "GCP Cloud Run", "RAGAS"],
    impact: [
      "30% fewer hallucinated answers, measured with RAGAS faithfulness.",
      "Every answer links to its source passage, so users can check it.",
      "Token-cost logging per request keeps spending visible.",
    ],
    challenges: [
      "Dense retrieval missed exact policy terms and IDs, so I added BM25 and fused the two result lists.",
      "Fixed-size chunks split tables and clauses; structure-aware chunking improved context precision.",
    ],
    lessons: [
      "Measure retrieval and generation separately. Most bad answers start with bad context.",
      "Evaluation sets are product assets. Build them before tuning prompts.",
    ],
  },
  {
    id: "agents",
    name: "Multi-agent workflow automation",
    tagline: "Agents that read invoices, check them against the database and draft follow-ups.",
    problem:
      "Purchase orders and invoices were checked by hand against system records, and follow-up emails were written one by one.",
    solution:
      "A supervisor agent routes each document to specialist workers for extraction, validation and drafting. A person approves anything that leaves the building.",
    architecture: [
      { label: "Supervisor", detail: "LangGraph router, shared state", kind: "model" },
      { label: "Extractor", detail: "PO / invoice → structured fields" },
      { label: "Validator", detail: "DB lookup via MCP tools", kind: "store" },
      { label: "Drafter", detail: "Follow-up email draft" },
      { label: "Human review", detail: "Approve, edit or reject", kind: "human" },
      { label: "LangSmith", detail: "Traces, cost, debugging" },
    ],
    tech: ["LangGraph", "OpenAI function calling", "Gemini function calling", "MCP", "LangSmith", "Python"],
    impact: [
      "Document checks and email drafting run without manual copy-paste.",
      "Human-in-the-loop approval keeps people in control of outbound messages.",
      "Full tracing makes every agent decision auditable and cost-visible.",
    ],
    challenges: [
      "Agents looping on ambiguous documents: solved with bounded retries and an explicit escalate-to-human path.",
      "Keeping tool calls safe: guardrails validate arguments before any database or email action.",
    ],
    lessons: [
      "Give each agent a narrow job and a typed output. Small agents are easier to debug.",
      "Tracing is not optional for agents. You cannot fix what you cannot replay.",
    ],
  },
  {
    id: "finetune",
    name: "Domain LLM fine-tuning",
    tagline: "A QLoRA-tuned 7–8B model for structured extraction, benchmarked against an API model.",
    problem:
      "Hosted API models are accurate but costly at volume and send data off-site. Would a small open model do the job?",
    solution:
      "Fine-tuned an open 7–8B model with QLoRA for structured information extraction, tracked every run in MLflow, and served the winner with vLLM.",
    architecture: [
      { label: "Dataset", detail: "Labelled extraction pairs", kind: "store" },
      { label: "QLoRA", detail: "PEFT on a 4-bit base model", kind: "model" },
      { label: "MLflow", detail: "Runs, metrics, artifacts" },
      { label: "Benchmark", detail: "vs base + GPT-class API" },
      { label: "vLLM", detail: "High-throughput serving" },
      { label: "REST", detail: "Endpoint for apps" },
    ],
    tech: ["Hugging Face Transformers", "PEFT", "PyTorch", "vLLM", "MLflow"],
    impact: [
      "A side-by-side comparison of accuracy, latency and cost against the base model and a GPT-class API.",
      "Self-hosted inference option that keeps data in-house.",
    ],
    challenges: [
      "Fitting training on limited GPU memory, handled with 4-bit quantisation and LoRA adapters.",
      "A fair benchmark: identical prompts, held-out data and the same output schema for every model.",
    ],
    lessons: [
      "Fine-tuning is a cost and privacy decision as much as an accuracy one.",
      "Decide the comparison you will make before training, or the result will tell you nothing.",
    ],
  },
  {
    id: "mlops",
    name: "Demand forecasting MLOps pipeline",
    tagline: "Sales forecasts with automated retraining, a model registry and drift alerts.",
    problem:
      "Purchase and production plans relied on gut feel and last year's numbers, and models built once were never retrained.",
    solution:
      "An XGBoost forecaster with seasonality and promotion features, checked against a seasonal-naive baseline, inside a pipeline that retrains, registers and deploys on its own.",
    architecture: [
      { label: "Features", detail: "Seasonality, promotions", kind: "store" },
      { label: "Train", detail: "XGBoost, time-based split", kind: "model" },
      { label: "Evaluate", detail: "MAPE / RMSE vs baseline" },
      { label: "Registry", detail: "MLflow model versions" },
      { label: "CI/CD", detail: "GitHub Actions + Docker" },
      { label: "Monitor", detail: "Data-drift alerts" },
    ],
    tech: ["scikit-learn", "XGBoost", "MLflow", "Docker", "GitHub Actions", "Pandas"],
    impact: [
      "Forecast quality reported against a seasonal-naive baseline, so improvement is measured.",
      "Retraining, registry and deployment run through CI/CD without manual steps.",
    ],
    challenges: [
      "Avoiding leakage: strictly time-ordered holdout sets instead of random splits.",
      "Promotions distort history, so they are modelled as explicit features.",
    ],
    lessons: [
      "Always beat a simple baseline first. It keeps the project honest.",
      "A model without monitoring is a model that quietly goes stale.",
    ],
  },
];

export const certifications = [
  {
    name: "Azure AI Apps and Agents Developer Associate",
    issuer: "Microsoft",
    year: "2026",
    tone: "microsoft",
    href: "https://learn.microsoft.com/en-us/users/chandrashekharchaudhari-9384/credentials/bd1183d92a519a43",
  },
  {
    name: "OCI 2025 Certified Generative AI Professional",
    issuer: "Oracle",
    year: "2025",
    tone: "oracle",
    href: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=6C639D723453F9C2BE18CD4622336AE5E9DFBB70D46A2E26CC15FE7F5A0FFB8C",
  },
  {
    name: "Generative AI Leader",
    issuer: "Google Cloud",
    tone: "google",
    href: "https://www.credly.com/badges/841deeb0-a414-4c6b-93ce-9f0646b3a988/public_url",
  },
  {
    name: "OCI 2025 Certified AI Foundations Associate",
    issuer: "Oracle",
    year: "2025",
    tone: "oracle",
    href: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=E7C422A73E4299958647A227966C1C55D23CEF97060C3E72F2F6B13E813D8E96",
  },
  {
    name: "Generative AI with Large Language Models",
    issuer: "Coursera",
    tone: "coursera",
    href: "https://www.coursera.org/account/accomplishments/certificate/BUIF2YTSUBXY",
  },
] as const;

export const whyHire = [
  {
    claim: "8+ years of engineering, not 8 months of prompting",
    evidence: "Infrastructure, Python development and analytics before AI, so production habits come built in.",
  },
  {
    claim: "Deep in the GenAI stack hiring teams need now",
    evidence: "Agentic AI with LangGraph and MCP, hybrid RAG with reranking, fine-tuning with QLoRA, evaluation with RAGAS.",
  },
  {
    claim: "Solves business problems, then picks the model",
    evidence: "Document intelligence that ends manual data entry; forecasts that feed purchasing decisions.",
  },
  {
    claim: "Delivers end to end",
    evidence: "Owns requirements, architecture, development, deployment, monitoring and user support at Vinayaka Services.",
  },
  {
    claim: "Ships to production",
    evidence: "Docker, Cloud Run, vLLM, FastAPI streaming, CI/CD with GitHub Actions, tracing with LangSmith.",
  },
  {
    claim: "Certified on three cloud AI platforms",
    evidence: "Microsoft Azure AI, Oracle OCI Generative AI and Google Cloud Generative AI Leader.",
  },
];

export const highlights = [
  {
    quote: "Turned scanned reports and images into validated JSON, so nobody re-types documents.",
    context: "Document intelligence on Gemini, Vinayaka Services",
  },
  {
    quote: "Cut hallucinations by 30% by measuring first, then fixing chunking and prompts.",
    context: "Enterprise RAG assistant, evaluated with RAGAS",
  },
  {
    quote: "Put a human approval step in front of every agent-drafted email.",
    context: "Multi-agent workflow on LangGraph",
  },
  {
    quote: "Benchmarked a fine-tuned 8B model against a GPT-class API on accuracy, latency and cost.",
    context: "Domain fine-tuning with QLoRA and vLLM",
  },
];

/** Skill constellation clusters. Every technology here appears in the resume. */
export type SkillCluster = {
  id: string;
  name: string;
  short: string;
  color: string;
  summary: string;
  tech: string[];
  practice: string[];
  proof: string;
};

export const skillClusters: SkillCluster[] = [
  {
    id: "genai",
    name: "Generative AI & LLMs",
    short: "GenAI & LLMs",
    color: "#8b5cf6",
    summary: "LLM features built for production: typed outputs, streaming, caching and visible token cost.",
    tech: ["Google Gemini", "Azure OpenAI", "OpenAI GPT", "Anthropic Claude", "Structured outputs", "Prompt engineering"],
    practice: [
      "Schema-first prompts with validation, error handling and automatic retries.",
      "Choosing between API models, fine-tuning and RAG on cost, latency and accuracy.",
    ],
    proof: "Multimodal document intelligence on Gemini at Vinayaka Services.",
  },
  {
    id: "rag",
    name: "RAG & retrieval",
    short: "RAG",
    color: "#00e5ff",
    summary: "Retrieval that finds exact terms and meaning, then answers only from cited passages.",
    tech: ["Qdrant", "pgvector", "Embeddings", "BM25 hybrid search", "Cross-encoder reranking", "RAGAS"],
    practice: [
      "Hybrid BM25 + vector search with cross-encoder reranking.",
      "Retrieval and generation measured separately with RAGAS.",
    ],
    proof: "Enterprise RAG assistant: 30% fewer hallucinations, measured with RAGAS.",
  },
  {
    id: "agents",
    name: "Agents & orchestration",
    short: "Agents",
    color: "#ff3cac",
    summary: "Small, typed agents with tools, bounded retries and a person in the loop where it matters.",
    tech: ["LangGraph", "LangChain", "MCP", "LangSmith", "Function calling", "Guardrails"],
    practice: [
      "Supervisor–worker graphs in LangGraph with shared state.",
      "Tool-calling agents over MCP with approval gates and full tracing.",
    ],
    proof: "Multi-agent invoice workflow with human approval on every outbound email.",
  },
  {
    id: "ml",
    name: "Machine learning",
    short: "ML",
    color: "#38bdf8",
    summary: "Training and fine-tuning when it pays off, always benchmarked against a simple baseline.",
    tech: ["PyTorch", "Hugging Face Transformers", "PEFT (LoRA / QLoRA)", "scikit-learn", "XGBoost"],
    practice: [
      "QLoRA fine-tuning of open 7–8B models on limited GPU memory.",
      "Time-ordered evaluation against baselines to avoid leakage.",
    ],
    proof: "Domain fine-tuning benchmarked against a GPT-class API; XGBoost demand forecasting.",
  },
  {
    id: "backend",
    name: "Backend, data & automation",
    short: "Backend & data",
    color: "#ffb547",
    summary: "The plumbing that makes AI useful: APIs, data pipelines and automations people rely on.",
    tech: ["Python", "SQL", "FastAPI", "REST APIs & webhooks", "Pandas", "JavaScript", "Flask", "Google Apps Script", "Playwright", "Power BI"],
    practice: [
      "Python, Apps Script and Playwright workflows that remove manual entry.",
      "Dashboards, reconciliations and MIS automation from three years of analytics.",
    ],
    proof: "Workflow tools with REST APIs, role-based logins, dashboards and alerts.",
  },
  {
    id: "cloud",
    name: "Cloud & MLOps",
    short: "Cloud & MLOps",
    color: "#3df5b4",
    summary: "From notebook to monitored endpoint, on any of the three major AI clouds.",
    tech: ["Azure AI Foundry", "Vertex AI", "Oracle Cloud (OCI)", "Docker", "GCP Cloud Run", "MLflow", "vLLM", "GitHub Actions", "Linux"],
    practice: [
      "Docker, Cloud Run and vLLM serving with GitHub Actions CI/CD.",
      "MLflow registry, LangSmith tracing and drift monitoring.",
    ],
    proof: "Certified on Microsoft Azure AI, Oracle OCI and Google Cloud.",
  },
];

export const education = {
  degree: "B.Sc. in Physics",
  school: "D.K. College, Dumraon (Bihar)",
  year: "2018",
};
