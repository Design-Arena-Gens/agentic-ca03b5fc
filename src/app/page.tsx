"use client";

import { useMemo, useState } from "react";
import { AgentResponse, RoadmapPhase } from "@/types/agent";

const ideaStarters = [
  "AI-powered resume review service",
  "YouTube automation agency for local businesses",
  "High-ticket affiliate marketing with reels",
  "Notion templates for small business finance",
  "WhatsApp broadcast newsletter for freelancers",
];

type AgentState =
  | { status: "idle" }
  | { status: "loading"; query: string }
  | { status: "error"; message: string; query: string }
  | { status: "success"; data: AgentResponse };

const ScorePill = ({ score, verdict }: { score: number; verdict: string }) => {
  const color =
    score >= 75 ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/40" : score >= 55 ? "bg-amber-500/10 text-amber-700 border-amber-500/40" : "bg-rose-500/10 text-rose-700 border-rose-500/40";
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-4 py-1 text-sm font-medium ${color}`}>
      <span className="h-2 w-2 rounded-full bg-current" />
      {verdict} · {Math.round(score)}/100
    </span>
  );
};

const PhaseCard = ({ phase }: { phase: RoadmapPhase }) => (
  <div className="rounded-2xl border border-zinc-200 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/70">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div>
        <p className="text-xs uppercase tracking-wide text-zinc-500">{phase.timeframe}</p>
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{phase.title}</h3>
      </div>
      <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
        {phase.focus}
      </span>
    </div>
    <div className="space-y-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
      <div>
        <p className="font-semibold text-zinc-800 dark:text-zinc-100">Key actions</p>
        <ul className="mt-2 space-y-2">
          {phase.actions.map((action) => (
            <li key={action} className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400" />
              <span>{action}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="font-semibold text-zinc-800 dark:text-zinc-100">Success signals</p>
        <ul className="mt-2 space-y-2">
          {phase.successSignals.map((signal) => (
            <li key={signal} className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
              <span>{signal}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
);

export default function Home() {
  const [query, setQuery] = useState("");
  const [state, setState] = useState<AgentState>({ status: "idle" });

  const isLoading = state.status === "loading";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    setState({ status: "loading", query: trimmed });

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Agent failed to respond.");
      }

      const payload = (await response.json()) as AgentResponse;
      setState({ status: "success", data: payload });
    } catch (error) {
      setState({
        status: "error",
        message: error instanceof Error ? error.message : "Unexpected agent error.",
        query: trimmed,
      });
    }
  };

  const handleSuggestion = (value: string) => {
    setQuery(value);
    setState({ status: "idle" });
  };

  const heroSubtitle = useMemo(() => {
    if (state.status === "success") {
      return `Agent blueprint generated ${new Intl.DateTimeFormat("en", {
        hour: "numeric",
        minute: "numeric",
      }).format(new Date(state.data.timestamp))}`;
    }
    if (state.status === "error") {
      return `Could not validate "${state.query}". Try a broader angle or different niche.`;
    }
    return "Give the agent an idea, platform, or niche — it returns a legal, low-cost roadmap.";
  }, [state]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <header className="mx-auto max-w-5xl px-6 py-16">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1 text-sm text-sky-300">
            <span className="flex h-2 w-2 rounded-full bg-sky-400" />
            Zero-to-income opportunity navigator
          </div>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Launch-ready AI agent that reverse-engineers profitable ideas before you spend a dollar
          </h1>
          <p className="max-w-2xl text-lg text-slate-200">{heroSubtitle}</p>
          <form onSubmit={handleSubmit} className="relative flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/10 p-6 backdrop-blur">
            <label htmlFor="idea" className="text-sm font-medium text-slate-200">
              Describe the idea, niche, or monetization angle you want to validate
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <textarea
                id="idea"
                required
                rows={3}
                placeholder="Example: Build a faceless YouTube automation agency that sells local service providers leads"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="flex-1 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-base text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-500/40 sm:min-h-[60px]"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center rounded-xl bg-sky-500 px-6 py-3 text-base font-medium text-white shadow-lg shadow-sky-500/30 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Analyzing..." : "Generate roadmap"}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {ideaStarters.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => handleSuggestion(starter)}
                  className="rounded-full border border-white/15 bg-white/5 px-4 py-1 text-sm text-slate-200 transition hover:border-sky-400 hover:text-white"
                >
                  {starter}
                </button>
              ))}
            </div>
          </form>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 pb-24">
        {state.status === "idle" && (
          <section className="grid gap-6 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur lg:grid-cols-3">
            <div className="space-y-3">
              <h2 className="text-xl font-semibold">How the agent helps you cash-flow ideas</h2>
              <p className="text-sm text-slate-200/80">
                Real-time research across YouTube breakdowns and the broader web validates legality, investment level, and monetization pathways.
              </p>
            </div>
            <ul className="space-y-4 text-sm text-slate-200/80 lg:col-span-2">
              <li className="flex gap-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                Audits social proof, case studies, and policy risks so you only chase legitimate opportunities.
              </li>
              <li className="flex gap-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-400" />
                Breaks the journey into four concrete phases with success metrics for each stage.
              </li>
              <li className="flex gap-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-400" />
                Delivers actionable validation checklists and ready-to-launch content angles.
              </li>
            </ul>
          </section>
        )}

        {state.status === "error" && (
          <section className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-8 text-rose-100">
            <h2 className="text-xl font-semibold">Agent could not map this idea yet</h2>
            <p className="mt-2 text-sm opacity-80">{state.message}</p>
            <p className="mt-4 text-sm opacity-70">
              Tip: Describe the audience, monetization path, and platform. Example: &quot;Teach AI automation for real-estate agents via cohort-based course.&quot;
            </p>
          </section>
        )}

        {state.status === "success" && (
          <section className="space-y-10">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-2">
                  <p className="text-sm uppercase tracking-wide text-slate-300">Opportunity breakdown</p>
                  <h2 className="text-2xl font-semibold text-white">{state.data.query}</h2>
                  <p className="text-base text-slate-200">{state.data.summary}</p>
                </div>
                <ScorePill score={state.data.legitimacy.score} verdict={state.data.legitimacy.verdict} />
              </div>

              <div className="mt-8 grid gap-6 md:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                  <p className="text-xs uppercase tracking-wide text-slate-300">Investment profile</p>
                  <h3 className="mt-2 text-lg font-semibold text-white">{state.data.investment.estimate}</h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-200/80">
                    {state.data.investment.notes.map((note) => (
                      <li key={note} className="flex gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                  <p className="text-xs uppercase tracking-wide text-slate-300">Opportunity angles</p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-200/80">
                    {state.data.opportunityAngles.map((angle) => (
                      <li key={angle} className="flex gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                        <span>{angle}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                  <p className="text-xs uppercase tracking-wide text-slate-300">Top risks</p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-200/80">
                    {state.data.riskFactors.map((risk) => (
                      <li key={risk} className="flex gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-white">Execution roadmap</h3>
              <div className="grid gap-6 md:grid-cols-2">
                {state.data.roadmap.phases.map((phase) => (
                  <PhaseCard key={phase.title} phase={phase} />
                ))}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <h3 className="text-lg font-semibold text-white">Immediate validation checklist</h3>
                <ul className="mt-4 space-y-3 text-sm text-slate-100/80">
                  {state.data.roadmap.immediateSteps.map((step) => (
                    <li key={step} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
                <h4 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-300">
                  Compliance & proof tasks
                </h4>
                <ul className="mt-2 space-y-2 text-sm text-slate-100/70">
                  {state.data.resources.validationChecks.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <h3 className="text-lg font-semibold text-white">Signals & research trail</h3>
                <div className="space-y-5">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-300">YouTube breakdowns</p>
                    <ul className="mt-3 space-y-3 text-sm text-slate-100/80">
                      {state.data.resources.videos.map((video) => (
                        <li key={video.url} className="group">
                          <a
                            href={video.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-sky-300 underline-offset-4 transition hover:text-sky-200 hover:underline"
                          >
                            {video.title}
                          </a>
                          <p className="mt-1 text-xs text-slate-200/70">
                            {video.views ? `${video.views.toLocaleString()} views • ` : ""}
                            {video.publishedAt ?? "Published date unavailable"}
                          </p>
                          <p className="text-xs text-slate-200/60">{video.snippet}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-300">Web coverage</p>
                    <ul className="mt-3 space-y-3 text-sm text-slate-100/80">
                      {state.data.resources.articles.map((article) => (
                        <li key={article.url} className="group">
                          <a
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-slate-100 underline-offset-4 transition hover:text-white hover:underline"
                          >
                            {article.title}
                          </a>
                          <p className="mt-1 text-xs text-slate-200/70">{article.snippet}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-6 rounded-2xl border border-white/10 bg-black/40 p-4 text-xs text-slate-200/70">
                  {state.data.legitimacy.positives.length > 0 && (
                    <p>
                      Positive signals: <span className="text-emerald-300">{state.data.legitimacy.positives.join(", ")}</span>
                    </p>
                  )}
                  {state.data.legitimacy.cautions.length > 0 && (
                    <p className="mt-1">
                      Watch-outs: <span className="text-amber-300">{state.data.legitimacy.cautions.join(", ")}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
