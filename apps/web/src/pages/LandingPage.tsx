import { Link } from "react-router-dom";

export function LandingPage() {
  return (
    <div className="page-shell flex min-h-screen items-center">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-8">
          <span className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-200">
            AI-powered delivery workflow for software teams
          </span>
          <div>
            <h1 className="max-w-4xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
              DevFlow AI turns planning, execution, and code review into one engineering cockpit.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              Manage projects, run Kanban delivery, collaborate with teammates, and use AI to review code,
              generate tasks from notes, summarize progress, and produce polished weekly reports.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link to="/signup" className="rounded-2xl bg-white px-6 py-3 font-medium text-slate-950 transition hover:scale-[1.02]">
              Start building
            </Link>
            <Link to="/login" className="rounded-2xl border border-white/15 bg-white/5 px-6 py-3 font-medium text-white hover:bg-white/10">
              Sign in
            </Link>
          </div>
        </div>

        <div className="glass-panel overflow-hidden p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              "Multi-workspace SaaS model",
              "Kanban task execution",
              "AI code review",
              "AI task generation",
              "Weekly reporting",
              "Role-based team management"
            ].map((feature) => (
              <div key={feature} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4 text-sm text-slate-200">
                {feature}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
