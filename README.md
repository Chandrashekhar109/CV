# Chandrashekhar Chaudhari: AI Engineer portfolio

A personal-brand site built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4 and three.js. It's a static page with one serverless route for the contact form, ready for Vercel.

```
npm install
npm run dev        # http://localhost:3000
npm run build      # production build + type check
```

---

## 1. Resume analysis

### Strengths
- **8+ years of continuous engineering** (2018 to now): infrastructure, then Python, then data, then AI. Most "AI engineer" candidates in 2026 have 1–2 years total; you have production habits that predate LLMs.
- **The full modern GenAI stack is on the page**: agentic AI (LangGraph, MCP, function calling), RAG with hybrid search and reranking, QLoRA fine-tuning, vLLM serving, and evaluation with RAGAS and LLM-as-judge. That covers almost every keyword AI hiring managers screen for.
- **Evaluation and LLMOps literacy**: RAGAS, LangSmith tracing, guardrails, PII handling, human-in-the-loop. This is what separates production engineers from demo builders.
- **Three-cloud certification**: Microsoft Azure AI Apps and Agents, OCI Generative AI Professional, Google Cloud GenAI Leader. That's rare for an individual contributor, and it reads as vendor-neutral.
- **One hard, measured number**: a 30% reduction in hallucinations.

### Differentiators
1. **Document intelligence in production.** Gemini multimodal OCR to validated JSON is a real business workflow, not a chatbot.
2. **Business-first analytics background.** You already know how to measure value in hours saved and decisions made.
3. **End-to-end ownership.** Requirements, architecture, deployment and support, at the same company.

---

## 2. Positioning and branding recommendations

1. **Lead with "production".** The headline is *"I build AI that holds up in production."* Your edge is reliability: validation, evals, tracing, guardrails.
2. **Add more numbers to the Vinayaka role.** If you can share them, add documents processed per month, extraction accuracy, hours of manual entry removed, and the number of users of the tools. Edit `experience[0]` in `src/lib/content.ts`. This is the single highest-value change you can make.
3. **Publish code for each case study.** Put the four projects in public GitHub repos with READMEs and a short architecture image, then set `link` on each project in `content.ts`. Right now the buttons point to your GitHub profile.
4. **Add a 60–90 second demo video or GIF** of the RAG assistant (cited answers) and the agent workflow with the human approval step.
5. **Keep the LinkedIn headline consistent** with the site: *AI Engineer | Agentic AI, RAG, LLM Applications | Azure, GCP, OCI certified*.
6. **Write one technical post** (for example "How RAGAS helped me cut RAG hallucinations by 30%") and link it from the site. It's strong social proof, and good for SEO.
7. **Get two short recommendations** from a manager or stakeholder at Vinayaka Services and Vivanta. Add them to `highlights` as real quotes once you have them.

---

## 3. How the site is built

The page scrolls through one continuous camera take in a 3D world made entirely in code (no images or paid assets).

```
src/
  film/
    shots.ts      the shot list: camera position, light and sky for each section
    sets.ts       the 3D sets: the opening (documents in, model, answer out), archive, agents, model layers, forecast, pillars, server hall, gates, sunrise
    engine.ts     camera, lighting, reflections, colour grade, quality control
    Film.tsx      mounts the canvas; a plain gradient shows if WebGL is unavailable
    state.ts      motion on/off setting
  components/     Nav, Footer, Switches (theme, motion), AskAI, sections/
  app/            layout, styles, share image, contact API, sitemap
  lib/            content.ts and site.ts (all copy), knowledge.ts (Ask my résumé), theme.ts
```

- **Edit text** in `src/lib/content.ts` and `src/lib/site.ts`. Opening and About copy is in `components/sections/Hero.tsx` and `About.tsx`.
- **Change the scene buttons**: each project has a button (search, approve, swap adapters, retrain). Its wording lives in `scene` in `src/components/sections/Projects.tsx`; the 3D set reacts through `film.step` in `src/film/state.ts`.
- **Link a section to a shot** with `data-shot="name"`; the name must exist in `shots.ts`.
- **Themes:** Night (default) and Day, saved per visitor.
- **Motion:** if a device has animations turned off, the film shows still shots and offers a "Play motion" button.
- **Slow machines:** the film lowers its own resolution first, then reflections and glow. Page text always stays sharp.

---

## 4. Deploy to Vercel

1. Push this folder to a new GitHub repository:
   ```
   git init
   git add .
   git commit -m "Portfolio"
   git branch -M main
   git remote add origin https://github.com/Chandrashekhar569/portfolio.git
   git push -u origin main
   ```
2. Go to <https://vercel.com/new>, import the repository, and keep the detected **Next.js** preset. No build settings need changing.
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SITE_URL`: your final URL, for example `https://chandrashekhar.dev` or `https://<project>.vercel.app`
   - `RESEND_API_KEY`: from <https://resend.com> (free tier), so the contact form delivers email
   - optional: `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (a sender on a domain you verified in Resend)
4. Click **Deploy**.
5. Optional custom domain: **Project > Settings > Domains**. Update `NEXT_PUBLIC_SITE_URL` and redeploy.
6. After launch:
   - Submit `https://<your-domain>/sitemap.xml` in Google Search Console.
   - Check the social card with the LinkedIn Post Inspector (<https://www.linkedin.com/post-inspector/>).
   - Validate structured data with <https://search.google.com/test/rich-results>.
   - Put the URL in your LinkedIn Featured section, your GitHub profile README and your resume header.

Without `RESEND_API_KEY`, the form still validates input and tells visitors to email you directly, so nothing is broken before the key is set.
