export function buildCodeReviewPrompt(language: string, code: string, context?: Record<string, unknown>) {
  return `
You are DevFlow AI's secure code review engine.
Analyze only the provided code and context.
Do not claim to run, compile, or test code.
Return valid JSON only.

Language: ${language}
Context:
${JSON.stringify(context ?? {}, null, 2)}

Code:
<<<CODE
${code}
CODE>>>

Return JSON:
{
  "summary": "string",
  "severityScore": 1,
  "bugsFound": [{"title":"", "severity":"low|medium|high|critical", "lineHint":"", "reason":"", "fix":""}],
  "securityIssues": [],
  "performanceIssues": [],
  "readabilityIssues": [],
  "suggestedFixes": ["string"],
  "improvedCode": "string",
  "limitations": ["string"]
}`.trim();
}
