import {
  aiGeneratedTaskSchema,
  codeReviewResultSchema,
  projectStatusSummarySchema,
  weeklyReportSchema as sharedWeeklyReportSchema
} from "@devflow-ai/shared";
import { z } from "zod";
import { prisma } from "../prisma/client.js";
import { buildCodeReviewPrompt } from "../ai/prompts/code-review.prompt.js";
import { buildStatusSummaryPrompt } from "../ai/prompts/status-summary.prompt.js";
import { buildTaskGeneratorPrompt } from "../ai/prompts/task-generator.prompt.js";
import { buildWeeklyReportPrompt } from "../ai/prompts/weekly-report.prompt.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/api-error.js";
import { MockAiProvider } from "../ai/providers/mock.provider.js";
import { OpenAiProvider } from "../ai/providers/openai.provider.js";

const generatedTasksEnvelopeSchema = z.object({
  tasks: z.array(aiGeneratedTaskSchema).max(20),
  warnings: z.array(z.string()).default([])
});

function getProvider() {
  return env.OPENAI_API_KEY ? new OpenAiProvider() : new MockAiProvider();
}

export async function generateTasksFromNotes(input: {
  workspaceId: string;
  projectId?: string;
  createdBy: string;
  notes: string;
  context?: Record<string, unknown>;
}) {
  const provider = getProvider();
  const result = await provider.completeJson({
    prompt: buildTaskGeneratorPrompt(input.notes, input.context),
    schema: generatedTasksEnvelopeSchema
  });

  const batch = await prisma.aiGeneratedTask.create({
    data: {
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      createdBy: input.createdBy,
      sourceNotes: input.notes,
      provider: provider.name,
      model: env.OPENAI_MODEL,
      generatedTasks: result.tasks,
      status: "COMPLETED"
    }
  });

  return {
    batchId: batch.id,
    tasks: result.tasks,
    warnings: result.warnings
  };
}

export async function reviewCodeWithAi(input: {
  workspaceId: string;
  projectId?: string;
  taskId?: string;
  createdBy: string;
  language: string;
  code: string;
  context?: Record<string, unknown>;
}) {
  const provider = getProvider();
  const result = await provider.completeJson({
    prompt: buildCodeReviewPrompt(input.language, input.code, input.context),
    schema: codeReviewResultSchema
  });

  const review = await prisma.codeReview.create({
    data: {
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      taskId: input.taskId,
      createdBy: input.createdBy,
      language: input.language,
      codeExcerpt: input.code.slice(0, 12000),
      contextText: JSON.stringify(input.context ?? {}),
      provider: provider.name,
      model: env.OPENAI_MODEL,
      summary: result.summary,
      bugs: result.bugsFound,
      securityIssues: result.securityIssues,
      performanceIssues: result.performanceIssues,
      readabilityIssues: result.readabilityIssues,
      suggestedFixes: result.suggestedFixes,
      improvedCode: result.improvedCode,
      severityScore: result.severityScore,
      status: "COMPLETED"
    }
  });

  return {
    reviewId: review.id,
    result
  };
}

export async function suggestImprovedCode(input: {
  workspaceId: string;
  projectId?: string;
  taskId?: string;
  createdBy: string;
  language: string;
  code: string;
  context?: Record<string, unknown>;
}) {
  const review = await reviewCodeWithAi(input);
  return {
    improvedCode: review.result.improvedCode,
    rationale: review.result.suggestedFixes
  };
}

export async function explainCode(input: {
  language: string;
  code: string;
  question?: string;
}) {
  const summary = [
    `This ${input.language} code appears to implement a focused unit of business logic.`,
    input.question ? `Requested focus: ${input.question}` : "Use the surrounding code review results to explain intent and risks."
  ].join(" ");

  return {
    explanation: summary,
    keyPoints: [
      "Review the control flow and edge-case handling.",
      "Validate external input before using it in business logic.",
      "Extract large branches into testable helper functions."
    ]
  };
}

export async function generateWeeklyReport(input: {
  workspaceId: string;
  projectId?: string;
  createdBy: string;
  weekStart: string;
  weekEnd: string;
}) {
  const [completedTasks, pendingTasks, codeReviews] = await Promise.all([
    prisma.task.findMany({
      where: {
        workspaceId: input.workspaceId,
        projectId: input.projectId,
        completedAt: {
          gte: new Date(input.weekStart),
          lte: new Date(`${input.weekEnd}T23:59:59.999Z`)
        }
      },
      select: { id: true, title: true, completedAt: true }
    }),
    prisma.task.findMany({
      where: {
        workspaceId: input.workspaceId,
        projectId: input.projectId,
        status: { not: "DONE" }
      },
      select: { id: true, title: true, status: true, dueAt: true }
    }),
    prisma.codeReview.findMany({
      where: {
        workspaceId: input.workspaceId,
        projectId: input.projectId
      },
      select: { id: true, summary: true, bugs: true, severityScore: true }
    })
  ]);

  const provider = getProvider();
  const result = await provider.completeJson({
    prompt: buildWeeklyReportPrompt({
      completedTasks,
      pendingTasks,
      codeReviews
    }),
    schema: sharedWeeklyReportSchema
  });

  const report = await prisma.weeklyReport.create({
    data: {
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      createdBy: input.createdBy,
      weekStart: new Date(input.weekStart),
      weekEnd: new Date(input.weekEnd),
      summary: result.summary,
      reportMarkdown: result.reportMarkdown,
      reportJson: result,
      provider: provider.name,
      model: env.OPENAI_MODEL,
      status: "COMPLETED"
    }
  });

  return {
    reportId: report.id,
    report: result
  };
}

export async function summarizeProjectStatus(input: {
  projectId: string;
  audience?: "manager" | "client" | "team";
}) {
  const project = await prisma.project.findUnique({
    where: { id: input.projectId },
    include: {
      tasks: true,
      codeReviews: true
    }
  });

  if (!project) {
    throw new ApiError(404, "INVALID_PROJECT", "Project not found");
  }

  const provider = getProvider();
  return provider.completeJson({
    prompt: buildStatusSummaryPrompt({
      audience: input.audience ?? "manager",
      openTasks: project.tasks.filter((task) => task.status !== "DONE").length,
      overdueTasks: project.tasks.filter((task) => task.dueAt && task.dueAt < new Date() && task.status !== "DONE").length,
      doneThisWeek: project.tasks.filter((task) => task.completedAt && task.completedAt > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length,
      latestCodeReviewFindings: project.codeReviews.slice(0, 3).map((review) => review.summary)
    }),
    schema: projectStatusSummarySchema
  });
}
