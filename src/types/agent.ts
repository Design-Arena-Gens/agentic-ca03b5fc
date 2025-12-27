export interface SearchDigest {
  title: string;
  url: string;
  snippet: string;
  source: "youtube" | "web";
  channel?: string;
  views?: number;
  publishedAt?: string;
}

export interface RoadmapPhase {
  title: string;
  timeframe: string;
  focus: string;
  actions: string[];
  successSignals: string[];
}

export interface LegitimacyCheck {
  verdict: "Likely legitimate" | "Needs validation" | "High risk";
  score: number;
  rationale: string;
  positives: string[];
  cautions: string[];
}

export interface InvestmentProfile {
  level: "zero" | "ultra-low" | "moderate";
  estimate: string;
  notes: string[];
}

export interface AgentResponse {
  query: string;
  summary: string;
  legitimacy: LegitimacyCheck;
  roadmap: {
    phases: RoadmapPhase[];
    immediateSteps: string[];
  };
  investment: InvestmentProfile;
  resources: {
    videos: SearchDigest[];
    articles: SearchDigest[];
    validationChecks: string[];
  };
  opportunityAngles: string[];
  riskFactors: string[];
  timestamp: string;
}

