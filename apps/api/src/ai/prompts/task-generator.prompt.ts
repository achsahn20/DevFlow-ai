export function buildTaskGeneratorPrompt(notes: string, context?: Record<string, unknown>) {
  return `
You are DevFlow AI's backlog structuring assistant.
Convert messy notes into software tasks.
Use only the provided notes and context.
Do not invent team members, deadlines, or requirements not supported by the input.
Return valid JSON only.

Context:
${JSON.stringify(context ?? {}, null, 2)}

Notes:
${notes}

Return JSON:
{
  "tasks": [
    {
      "title": "string",
      "description": "string",
      "priority": "LOW|MEDIUM|HIGH|URGENT",
      "suggestedDueDate": "YYYY-MM-DD|null",
      "category": "string",
      "acceptanceCriteria": ["string"],
      "confidence": 0.0
    }
  ],
  "warnings": ["string"]
}`.trim();
}
