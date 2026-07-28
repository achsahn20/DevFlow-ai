import type { z } from "zod";

export interface CompletionRequest<TSchema extends z.ZodTypeAny> {
  prompt: string;
  schema: TSchema;
}

export interface AiProvider {
  name: string;
  completeJson<TSchema extends z.ZodTypeAny>(request: CompletionRequest<TSchema>): Promise<z.infer<TSchema>>;
}
