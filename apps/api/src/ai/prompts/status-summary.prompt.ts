export function buildStatusSummaryPrompt(payload: Record<string, unknown>) {
  return `
You are a project status summarizer for managers and clients.
Keep the summary short, factual, and low-jargon.
Use only the supplied data.
Return valid JSON only.

Payload:
${JSON.stringify(payload, null, 2)}

Return JSON:
{
  "health": "green|yellow|red",
  "summary": "string",
  "topRisks": ["string"],
  "nextActions": ["string"]
}`.trim();
}
