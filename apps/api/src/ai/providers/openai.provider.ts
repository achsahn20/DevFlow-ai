import type { z } from "zod";
import { env } from "../../config/env.js";
import { ApiError } from "../../utils/api-error.js";
import type { AiProvider, CompletionRequest } from "./provider.js";

function extractJsonFromText(text: string) {
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1) {
    throw new ApiError(502, "AI_PROVIDER_FAILURE", "AI provider did not return JSON");
  }

  return text.slice(firstBrace, lastBrace + 1);
}

export class OpenAiProvider implements AiProvider {
  name = "openai";

  async completeJson<TSchema extends z.ZodTypeAny>({ prompt, schema }: CompletionRequest<TSchema>) {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: env.OPENAI_MODEL,
        input: prompt
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new ApiError(502, "AI_PROVIDER_FAILURE", `OpenAI request failed: ${errorText}`);
    }

    const data = (await response.json()) as {
      output_text?: string;
      output?: Array<{ content?: Array<{ text?: string }> }>;
    };

    const outputText =
      data.output_text ??
      data.output?.flatMap((item) => item.content ?? []).map((item) => item.text ?? "").join("\n") ??
      "";

    const parsed = JSON.parse(extractJsonFromText(outputText));
    return schema.parse(parsed);
  }
}
