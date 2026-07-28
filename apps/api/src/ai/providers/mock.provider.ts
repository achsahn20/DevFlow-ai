import type { z } from "zod";
import { aiGeneratedTaskSchema, codeReviewResultSchema, projectStatusSummarySchema, weeklyReportSchema } from "@devflow-ai/shared";
import type { AiProvider, CompletionRequest } from "./provider.js";

function extractBulletTasks(prompt: string) {
  return prompt
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("-") || line.startsWith("*"))
    .slice(0, 8)
    .map((line, index) => ({
      title: line.replace(/^[-*]\s*/, "").slice(0, 80) || `Generated task ${index + 1}`,
      description: `Implement and validate: ${line.replace(/^[-*]\s*/, "")}`,
      priority: index === 0 ? "HIGH" : "MEDIUM",
      suggestedDueDate: null,
      category: "feature",
      acceptanceCriteria: ["Implemented", "Tested", "Reviewed"],
      confidence: 0.74
    }));
}

export class MockAiProvider implements AiProvider {
  name = "mock-ai";

  async completeJson<TSchema extends z.ZodTypeAny>({ prompt, schema }: CompletionRequest<TSchema>) {
    const schemaRef = schema as unknown;
    let payload: unknown;

    if (schemaRef === codeReviewResultSchema) {
      payload = {
        summary: "The code is generally understandable, but there are validation, error handling, and security hardening opportunities.",
        severityScore: 6,
        bugsFound: [
          {
            title: "Missing defensive validation",
            severity: "medium",
            lineHint: "",
            reason: "The snippet may rely on assumptions about input shape.",
            fix: "Validate the input schema before executing business logic."
          }
        ],
        securityIssues: [
          {
            title: "Potential trust of unverified input",
            severity: "medium",
            lineHint: "",
            reason: "The code may use user-controlled values without enough guards.",
            fix: "Sanitize and validate request values before use."
          }
        ],
        performanceIssues: [],
        readabilityIssues: [
          {
            title: "Logic could be decomposed",
            severity: "low",
            lineHint: "",
            reason: "Large functions are harder to review and test.",
            fix: "Split validation, persistence, and transformation into separate helpers."
          }
        ],
        suggestedFixes: [
          "Add boundary validation with Zod.",
          "Return consistent error objects.",
          "Separate pure transformation logic from side effects."
        ],
        improvedCode: "// Mock provider: connect an OpenAI key to receive real improved code output.\n",
        limitations: ["This is a deterministic fallback response because no AI API key is configured."]
      };
    } else if (schemaRef === weeklyReportSchema) {
      payload = {
        summary: "The team advanced key delivery work this week while keeping risk visible.",
        wins: ["Authentication and task flow moved forward.", "Collaboration activity remained consistent."],
        risks: ["Some planned work remains in progress.", "AI review findings should be triaged before release."],
        nextWeekPlan: ["Complete remaining pending tasks.", "Address high-severity review findings."],
        metrics: {
          completedCount: 0,
          pendingCount: 0,
          bugsFound: 0
        },
        reportMarkdown:
          "# Weekly Report\n\n## Summary\nThe team advanced core project execution work.\n\n## Risks\n- Pending work remains\n"
      };
    } else if (schemaRef === projectStatusSummarySchema) {
      payload = {
        health: "yellow",
        summary: "The project is making progress, but open tasks and review findings create moderate delivery risk.",
        topRisks: ["Pending backlog items", "Unresolved review issues"],
        nextActions: ["Prioritize high-severity bugs", "Close overdue tasks"]
      };
    } else {
      payload = {
        tasks: (extractBulletTasks(prompt).length ? extractBulletTasks(prompt) : [aiGeneratedTaskSchema.parse({
          title: "Review project notes and create backlog items",
          description: "Break the submitted notes into a concrete implementation task list.",
          priority: "HIGH",
          suggestedDueDate: null,
          category: "planning",
          acceptanceCriteria: ["Notes reviewed", "Tasks created"],
          confidence: 0.7
        })]),
        warnings: ["Mock AI provider is active because no OpenAI API key was configured."]
      };
    }

    return schema.parse(payload);
  }
}
