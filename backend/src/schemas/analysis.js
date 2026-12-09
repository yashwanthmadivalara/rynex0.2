import { z } from 'zod';

const nonEmpty = z.string().trim().min(1);

export const aiAnalysisSchema = z.object({
  projectSummary: nonEmpty,
  missingInformation: z.array(nonEmpty),
  clientQuestions: z.array(nonEmpty),
  tasks: z.array(z.object({
    title: nonEmpty,
    description: nonEmpty,
    deliverable: nonEmpty
  })),
  milestones: z.array(z.object({
    title: nonEmpty,
    outcome: nonEmpty
  }))
}).strict();

export const analysisResponseSchema = aiAnalysisSchema.extend({
  completenessScore: z.number().int().min(0).max(100),
  provider: z.enum(['gemini', 'ollama']),
  fallbackUsed: z.boolean()
});

export function parseModelJson(text) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  return JSON.parse(cleaned);
}
