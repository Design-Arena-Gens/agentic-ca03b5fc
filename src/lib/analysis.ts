import { AgentResponse, LegitimacyCheck, RoadmapPhase, SearchDigest } from "@/types/agent";

const POSITIVE_KEYWORDS = [
  "case study",
  "success",
  "results",
  "legit",
  "legal",
  "step by step",
  "beginner",
  "2024",
  "proof",
  "strategy",
  "tutorial",
];

const CAUTION_KEYWORDS = [
  "scam",
  "illegal",
  "copyright",
  "strike",
  "ban",
  "lawsuit",
  "mlm",
  "pyramid",
  "warning",
  "too good",
  "overnight",
];

const ZERO_INVESTMENT_KEYWORDS = ["zero investment", "free", "no money", "without money", "no cost"];
const LOW_INVESTMENT_KEYWORDS = ["low investment", "under $100", "cheap", "budget", "bootstrap"];

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const toSentenceCase = (value: string) => {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
};

const analyzeSignals = (sources: SearchDigest[]) => {
  const positives = new Set<string>();
  const cautions = new Set<string>();
  let positiveScore = 0;
  let cautionScore = 0;

  sources.forEach((item) => {
    const haystack = `${item.title} ${item.snippet}`.toLowerCase();

    POSITIVE_KEYWORDS.forEach((keyword) => {
      if (haystack.includes(keyword) && !positives.has(keyword)) {
        positives.add(keyword);
        positiveScore += 1;
      }
    });

    CAUTION_KEYWORDS.forEach((keyword) => {
      if (haystack.includes(keyword) && !cautions.has(keyword)) {
        cautions.add(keyword);
        cautionScore += 1.25;
      }
    });
  });

  return {
    positives: Array.from(positives).map(toSentenceCase),
    cautions: Array.from(cautions).map(toSentenceCase),
    positiveScore,
    cautionScore,
  };
};

const buildLegitimacy = (
  videos: SearchDigest[],
  articles: SearchDigest[],
  query: string
): LegitimacyCheck => {
  const combined = [...videos, ...articles];
  const { positives, cautions, positiveScore, cautionScore } = analyzeSignals(combined);
  const base = 55;
  const availabilityBonus = Math.min(videos.length, 6) * 2 + Math.min(articles.length, 6) * 1.5;
  const score = clamp(base + positiveScore * 6 + availabilityBonus - cautionScore * 12, 10, 96);

  let verdict: LegitimacyCheck["verdict"];
  if (score >= 75) {
    verdict = "Likely legitimate";
  } else if (score >= 55) {
    verdict = "Needs validation";
  } else {
    verdict = "High risk";
  }

  const rationaleParts = [
    `${videos.length} YouTube breakdown${videos.length === 1 ? "" : "s"}`,
    `${articles.length} broader web insight${articles.length === 1 ? "" : "s"}`,
  ];

  if (positives.length > 0) {
    rationaleParts.push(`positive signals: ${positives.slice(0, 3).join(", ")}`);
  }
  if (cautions.length > 0) {
    rationaleParts.push(`caution flags: ${cautions.slice(0, 2).join(", ")}`);
  }

  return {
    verdict,
    score,
    rationale: `Analysis for "${query}" considers ${rationaleParts.join("; ")}.`,
    positives,
    cautions,
  };
};

const inferInvestment = (articles: SearchDigest[], videos: SearchDigest[]) => {
  const combined = [...articles, ...videos];
  const haystack = combined.map((item) => `${item.title} ${item.snippet}`.toLowerCase()).join(" ");

  const zeroHits = ZERO_INVESTMENT_KEYWORDS.filter((keyword) => haystack.includes(keyword)).length;
  const lowHits = LOW_INVESTMENT_KEYWORDS.filter((keyword) => haystack.includes(keyword)).length;

  if (zeroHits >= 2) {
    return {
      level: "zero" as const,
      estimate: "$0 – $25 (tool stack, hosting, validation)",
      notes: [
        "Lean heavily on free trials and platform incentives",
        "Reinvest any early revenue back into higher-leverage tools",
      ],
    };
  }
  if (zeroHits === 1 || lowHits >= 2) {
    return {
      level: "ultra-low" as const,
      estimate: "$25 – $150 (software, domain, basic automation)",
      notes: [
        "Prioritize no-code/low-code tools with free tiers",
        "Validate demand before committing to paid ads or inventory",
      ],
    };
  }
  return {
    level: "moderate" as const,
    estimate: "$150 – $500 (branding, tooling, experimentation)",
    notes: [
      "Start with a tight MVP to limit cash burn",
      "Track payback period on each expense to stay cash-flow positive",
    ],
  };
};

const buildRoadmap = (query: string, legitimacy: LegitimacyCheck): RoadmapPhase[] => {
  const normalizedQuery = toSentenceCase(query.trim());
  return [
    {
      title: "Validate the opportunity",
      timeframe: "Days 1 - 3",
      focus: "Proof of demand & regulatory review",
      actions: [
        `Review top 5 community discussions about "${normalizedQuery}" for demand signals`,
        "Document platform policies or marketplace rules you must comply with",
        "List 3 target customer personas and their core pains",
      ],
      successSignals: [
        "At least 10 conversations mentioning the problem recently",
        "No direct policy restrictions on monetization routes",
        "Clear willingness to pay or invest time from prospects",
      ],
    },
    {
      title: "Prototype & audience building",
      timeframe: "Week 1 - 2",
      focus: "Launch tangible value quickly",
      actions: [
        "Create a minimum viable offer (template, guide, or service package)",
        "Publish 3 educational micro-content pieces on YouTube Shorts or Reels",
        "Collect early sign-ups using a waitlist or lead magnet",
      ],
      successSignals: [
        "First 20 engaged subscribers/leads",
        "Consistent engagement (watch time, replies, saves)",
        "Direct feedback validating the offer positioning",
      ],
    },
    {
      title: "Monetize & refine",
      timeframe: "Week 3 - 5",
      focus: "Generate early revenue and optimize",
      actions: [
        "Test one paid offer (coaching call, digital kit, affiliate bundle)",
        "Automate lead nurture with a simple email/text drip",
        "Track conversion metrics and highlight bottlenecks for iteration",
      ],
      successSignals: [
        "First $500 revenue milestone",
        "Repeatable workflow documented for fulfillment",
        "Customer testimonials or case studies emerging",
      ],
    },
    {
      title: "Scale sustainably",
      timeframe: "Month 2+",
      focus: "Systems, partnerships & channel expansion",
      actions: [
        "Secure at least one complementary partner or affiliate source",
        "Introduce leverage via automation, contractors, or productization",
        "Explore paid traffic once organic conversion is proven",
      ],
      successSignals: [
        ">30% of revenue driven by repeatable systems, not manual effort",
        "Customer acquisition cost < 30% of first-month revenue",
        `Legitimacy score trending upward (currently ${Math.round(legitimacy.score)}/100)`,
      ],
    },
  ];
};

const buildSummary = (query: string, legitimacy: LegitimacyCheck, investment: AgentResponse["investment"]) => {
  const tone = legitimacy.verdict === "High risk" ? "raises significant red flags" : legitimacy.verdict === "Needs validation" ? "shows promise but needs structured validation" : "has strong traction with credible proof points";
  const investmentLabel =
    investment.level === "zero"
      ? "can start with virtually no upfront spend"
      : investment.level === "ultra-low"
      ? "requires only ultra-low starter costs"
      : "may need a modest starter budget";

  return `The "${query}" opportunity ${tone}. It ${investmentLabel} and currently scores ${Math.round(
    legitimacy.score
  )}/100 on legitimacy based on public signals. Focus on rapid validation, quick monetization loops, and platform compliance.`;
};

const buildOpportunityAngles = (query: string) => {
  const focus = toSentenceCase(query.trim());
  return [
    `Package expert knowledge around ${focus} into premium templates or swipe files`,
    `Launch a community or accountability cohort for beginners exploring ${focus}`,
    `Curate affiliate bundles that solve adjacent needs for people interested in ${focus}`,
  ];
};

const buildRiskFactors = (legitimacy: LegitimacyCheck) => {
  const risks = [
    "Platform or marketplace policy changes could limit distribution",
    "Market saturation may suppress margins without differentiation",
    "Unverified suppliers or partners could damage trust",
  ];
  if (legitimacy.cautions.length > 0) {
    risks.unshift(`Community feedback flags: ${legitimacy.cautions.slice(0, 2).join(", ")}`);
  }
  if (legitimacy.score < 60) {
    risks.unshift("Legitimacy score is below 60, double down on compliance validation before scaling");
  }
  return risks;
};

const buildValidationChecklist = (query: string, legitimacy: LegitimacyCheck) => {
  const tasks = [
    `Run a 48-hour demand test: share the "${query}" offer in 3 relevant communities and track responses`,
    "Set up a lightweight ledger to track every dollar of spend vs. revenue",
    "Document legal/regulatory requirements for your primary geography and niche",
  ];
  if (legitimacy.score < 70) {
    tasks.push("Interview 5 potential customers to stress-test value proposition before committing time");
  }
  return tasks;
};

export const buildAgentResponse = (params: {
  query: string;
  videos: SearchDigest[];
  articles: SearchDigest[];
}): AgentResponse => {
  const { query, videos, articles } = params;
  const legitimacy = buildLegitimacy(videos, articles, query);
  const investment = inferInvestment(articles, videos);
  const roadmap = buildRoadmap(query, legitimacy);

  return {
    query,
    summary: buildSummary(query, legitimacy, investment),
    legitimacy,
    investment,
    roadmap: {
      phases: roadmap,
      immediateSteps: [
        `Digest top case studies for "${query}" and note monetization patterns`,
        "Launch a public build-in-public thread to attract collaborators and accountability",
        "Draft a one-page operating plan covering offer, channels, and compliance checklist",
      ],
    },
    resources: {
      videos,
      articles,
      validationChecks: buildValidationChecklist(query, legitimacy),
    },
    opportunityAngles: buildOpportunityAngles(query),
    riskFactors: buildRiskFactors(legitimacy),
    timestamp: new Date().toISOString(),
  };
};
