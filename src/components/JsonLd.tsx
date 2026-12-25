import { site } from "@/lib/site";
import { certifications } from "@/lib/content";

export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${site.url}/#person`,
        name: site.name,
        jobTitle: "AI Engineer",
        description: site.description,
        url: site.url,
        email: `mailto:${site.email}`,
        image: `${site.url}/opengraph-image`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Surat",
          addressRegion: "Gujarat",
          addressCountry: "IN",
        },
        sameAs: [site.linkedin, site.github],
        worksFor: { "@type": "Organization", name: "Vinayaka Services" },
        alumniOf: { "@type": "CollegeOrUniversity", name: "D.K. College, Dumraon" },
        knowsLanguage: site.languages,
        knowsAbout: [
          "Generative AI",
          "Agentic AI",
          "Retrieval-Augmented Generation",
          "Large Language Models",
          "Multi-agent systems",
          "Prompt engineering",
          "LLM evaluation",
          "LangChain",
          "LangGraph",
          "Fine-tuning (LoRA, QLoRA)",
          "MLOps",
          "Python",
          "Azure AI Foundry",
          "Google Vertex AI",
          "Oracle Cloud Infrastructure",
        ],
        hasCredential: certifications.map((c) => ({
          "@type": "EducationalOccupationalCredential",
          name: c.name,
          credentialCategory: "certification",
          recognizedBy: { "@type": "Organization", name: c.issuer },
          ...("href" in c && c.href ? { url: c.href } : {}),
        })),
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: `${site.name}, Generative AI Engineer`,
        inLanguage: "en",
        publisher: { "@id": `${site.url}/#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${site.url}/#profile`,
        url: site.url,
        name: site.title,
        mainEntity: { "@id": `${site.url}/#person` },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
