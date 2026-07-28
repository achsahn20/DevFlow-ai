import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { explainCode, reviewCode, suggestCode } from "../services/ai.api";

export function AICodeReviewPage() {
  const { workspaceId = "" } = useParams();
  const [language, setLanguage] = useState("typescript");
  const [code, setCode] = useState("export function sum(a: number, b: number) {\n  return a + b;\n}\n");
  const [projectId, setProjectId] = useState("");

  const reviewMutation = useMutation({
    mutationFn: () => reviewCode({ workspaceId, projectId: projectId || undefined, language, code })
  });

  const suggestionMutation = useMutation({
    mutationFn: () => suggestCode({ workspaceId, projectId: projectId || undefined, language, code })
  });

  const explainMutation = useMutation({
    mutationFn: () => explainCode({ workspaceId, language, code, question: "Explain the logic and the main risks." })
  });

  return (
    <div className="page-shell grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="glass-panel space-y-4 p-6">
        <div>
          <h1 className="text-3xl font-semibold text-white">AI code review</h1>
          <p className="mt-2 text-slate-300">Paste a snippet, choose a language, and generate structured engineering feedback.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <input className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3" placeholder="Project id (optional)" value={projectId} onChange={(event) => setProjectId(event.target.value)} />
          <input className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3" placeholder="Language" value={language} onChange={(event) => setLanguage(event.target.value)} />
        </div>
        <textarea className="min-h-[420px] w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 font-mono text-sm" value={code} onChange={(event) => setCode(event.target.value)} />
        <div className="flex flex-wrap gap-3">
          <button onClick={() => reviewMutation.mutate()} className="rounded-2xl bg-white px-5 py-3 text-sm font-medium text-slate-950">
            Run review
          </button>
          <button onClick={() => suggestionMutation.mutate()} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm text-white">
            Suggest improved code
          </button>
          <button onClick={() => explainMutation.mutate()} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm text-white">
            Explain code
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="glass-panel p-6">
          <h2 className="section-title">Review result</h2>
          <p className="mt-4 text-slate-300">{reviewMutation.data?.result?.summary ?? "Run a review to see bugs, security issues, and improved code."}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <p className="text-sm text-slate-400">Severity score</p>
              <p className="mt-2 text-3xl font-semibold text-white">{reviewMutation.data?.result?.severityScore ?? "-"}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <p className="text-sm text-slate-400">Detected bugs</p>
              <p className="mt-2 text-3xl font-semibold text-white">{reviewMutation.data?.result?.bugsFound?.length ?? 0}</p>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="section-title">Improved code</h2>
          <pre className="mt-4 overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/40 p-4 text-sm text-slate-200">
            {suggestionMutation.data?.improvedCode ?? reviewMutation.data?.result?.improvedCode ?? "// Suggestions will appear here"}
          </pre>
        </div>

        <div className="glass-panel p-6">
          <h2 className="section-title">Code explanation</h2>
          <p className="mt-4 text-slate-300">{explainMutation.data?.explanation ?? "Ask DevFlow AI to explain the snippet in plain English."}</p>
        </div>
      </div>
    </div>
  );
}
