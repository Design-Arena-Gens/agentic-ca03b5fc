## Agentic Opportunity Navigator

AI assistant that researches YouTube and the wider web to validate low or zero-investment money-making ideas. The agent spots legal red flags, grades legitimacy, estimates startup costs, and returns a phased roadmap with validation checklists, curated resources, and opportunity angles.

### 🚀 Key Features
- Fast UI for describing the idea and triggering research with curated prompts.
- Serverless research pipeline that scrapes YouTube signals and DuckDuckGo SERPs without external APIs.
- Heuristic analysis engine that scores legitimacy, infers investment levels, shapes roadmaps, and exposes risks (`src/lib/analysis.ts`).
- Production-ready styling with Tailwind, mobile-first layout, and actionable reporting cards.

### 🛠️ Tech Stack
- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- Serverless API route for research (`src/app/api/agent/route.ts`)
- Cheerio-powered HTML parsing for public search insights

### 📦 Local Development
```bash
npm install
npm run dev
```

Visit `http://localhost:3000` and submit an idea such as *“AI-powered resume review service”*. Results stream in once the agent completes external lookups.

### ✅ Quality Checks
```bash
npm run lint
npm run build
```

### 🌐 Deployment
The app is deployed on Vercel at [https://agentic-ca03b5fc.vercel.app](https://agentic-ca03b5fc.vercel.app). Redeploy with:

```bash
npx vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-ca03b5fc
```

### ⚠️ Notes
- Public scraping may occasionally rate-limit. Re-run or tweak the query if no signals return.
- All heuristics are deterministic — review outputs and cross-check before investing real capital.
