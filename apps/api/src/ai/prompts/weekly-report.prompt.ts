export function buildWeeklyReportPrompt(payload: Record<string, unknown>) {
  return `
You are DevFlow AI's weekly software delivery reporting assistant.
Summarize only the supplied metrics, tasks, blockers, and review findings.
Do not invent progress, hours, or outcomes.
Return valid JSON only.

Payload:
${JSON.stringify(payload, null, 2)}

Return JSON:
{
  "summary": "string",
  "wins": ["string"],
  "risks": ["string"],
  "nextWeekPlan": ["string"],
  "metrics": {"completedCount": 0, "pendingCount": 0, "bugsFound": 0},
  "reportMarkdown": "string"
}`.trim();
}
