import { z } from "zod";
import { categoryKeys } from "./categories";
import { locales } from "./i18n";
import { normalizeKzPhone } from "./phone";

const phone = z.string().transform((value, ctx) => {
  const normalized = normalizeKzPhone(value);
  if (!normalized) {
    ctx.addIssue({ code: "custom", message: "invalid_phone" });
    return z.NEVER;
  }
  return normalized;
});

const text = (max: number) => z.string().trim().max(max);

export const ClientLeadSchema = z.object({
  type: z.literal("client"),
  lang: z.enum(locales),
  name: text(80).min(1),
  phone,
  time: text(40),
  address: text(200),
  comment: text(1000),
  district: text(40),
  category: z.enum(categoryKeys),
  masterId: text(40).nullable(),
  masterName: text(80).nullable(),
  diagnosisId: text(40).nullable(),
  summary: text(600),
  website: z.string().max(500).optional(), // honeypot: real users never see this field
});

export const MasterLeadSchema = z.object({
  type: z.literal("master"),
  lang: z.enum(locales),
  name: text(80).min(1),
  phone,
  city: text(60),
  specialties: z.array(z.enum(categoryKeys)).max(12),
  experience: z.number().int().min(0).max(60),
  hasCar: z.boolean(),
  website: z.string().max(500).optional(),
});

export const LeadSchema = z.discriminatedUnion("type", [ClientLeadSchema, MasterLeadSchema]);

export type LeadInput = z.infer<typeof LeadSchema>;
export type LeadStatus = "new" | "in_progress" | "done" | "rejected";
type WithoutHoneypot<T> = T extends unknown ? Omit<T, "website"> : never; // distributes over the union
export type Lead = WithoutHoneypot<LeadInput> & { id: string; createdAt: string; status: LeadStatus };

export const LEADS_FILE = "leads.json";
