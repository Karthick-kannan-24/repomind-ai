import { z } from "zod";

export const severitySchema = z.enum([
  "critical",
  "high",
  "medium",
  "low",
  "info",
]);

export const findingSchema = z.object({
  title: z.string().min(1),
  severity: severitySchema,
  confidence: z.number().min(0).max(1),
  category: z.string().min(1),
  filePath: z.string().min(1),
  evidence: z.string().trim().min(1),
  explanation: z.string().min(1),
  remediation: z.string().min(1),
});

export const agentResponseSchema = z.object({
  agent: z.string().min(1),
  summary: z.string().min(1),
  findings: z.array(findingSchema),
  recommendations: z.array(z.string()),
});

export type Finding = z.infer<typeof findingSchema>;

export type AgentResponse = z.infer<typeof agentResponseSchema>;