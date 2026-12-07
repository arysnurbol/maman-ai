import { z } from "zod";
import { categoryKeys } from "./categories";

/** The structured answer Claude must return. Shared by the API route and the UI. */
export const DiagnosisSchema = z.object({
  is_service_request: z
    .boolean()
    .describe("false when the input is not about a repair, household or office service"),
  category: z.enum(categoryKeys),
  item: z.string().describe("What is broken or what service is needed, e.g. 'кір жуғыш машина'"),
  brand_model: z.string().nullable().describe("Brand and model if readable from photo or text"),
  summary: z.string().describe("One or two plain sentences: what is most likely going on"),
  urgency: z.enum(["low", "medium", "high", "emergency"]),
  safety_warning: z.string().nullable(),
  confidence: z.enum(["low", "medium", "high"]),
  causes: z
    .array(
      z.object({
        title: z.string(),
        probability: z.number().int().describe("Percent; all causes sum to 100"),
        explanation: z.string(),
      }),
    )
    .describe("1-4 likely causes, most likely first. Empty for pure services such as cleaning"),
  diy: z.object({
    possible: z.boolean(),
    steps: z.array(z.string()).describe("Safe checks a non-specialist can do, max 4"),
    caution: z.string().nullable(),
  }),
  price: z.object({
    repair_min_kzt: z.number().int(),
    repair_max_kzt: z.number().int(),
    new_min_kzt: z.number().int().nullable().describe("Typical price of a comparable new item, if relevant"),
    new_max_kzt: z.number().int().nullable(),
    verdict: z.enum(["repair", "replace", "either", "not_applicable"]),
    verdict_reason: z.string(),
  }),
  service_mode: z.enum(["home_visit", "pickup", "either"]),
  photo_requests: z
    .array(z.string())
    .describe("Up to 3 extra photos that would raise confidence; empty if not needed"),
  master_brief: z.object({
    headline: z.string(),
    checks: z.array(z.string()).describe("What the master should check first, in order"),
    tools: z.array(z.string()),
    parts: z.array(z.object({ name: z.string(), note: z.string().nullable() })),
    time_estimate_min: z.number().int(),
    notes: z.string().nullable(),
  }),
});

export type Diagnosis = z.infer<typeof DiagnosisSchema>;
