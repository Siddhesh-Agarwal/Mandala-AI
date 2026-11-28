import { z } from "zod";

export const patternSchema = z.enum(["kolam", "rangoli", "mandala"]);

export const turnstileTokenSchema = z.string().min(1).max(2048);

export const generateSchema = z.object({
  pattern: patternSchema,
  festiveMode: z.enum(["yes", "no"]),
});

export const generateRequestSchema = generateSchema.extend({
  turnstileToken: turnstileTokenSchema,
});

export const filterSchema = z.object({
  pattern: z.enum(["kolam", "rangoli", "mandala", "all"]),
  festiveModeOnly: z.enum(["yes", "no"]),
});

export const deleteSchema = z.object({ id: z.string() });

export const deleteRequestSchema = deleteSchema.extend({
  turnstileToken: turnstileTokenSchema,
});

export type GenerateInput = z.infer<typeof generateSchema>;
export type FilterInput = z.infer<typeof filterSchema>;
export type Pattern = z.infer<typeof patternSchema>;
