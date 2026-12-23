import { z } from "zod";
import { checks, roles, uses } from "./model";
export const key = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,116}$/);
export const pin = z
  .string()
  .trim()
  .regex(/^[1-9]\d{5}$/, "Enter a six-digit Indian PIN.");
export const phone = z
  .string()
  .max(20)
  .transform((v) => v.replace(/[\s()-]/g, "").replace(/^\+91/, ""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter your ten-digit mobile number."));
export const line = z.strictObject({ id: key, quantity: z.int().min(1).max(999) });
export const basket = z.strictObject({
  items: z.array(line).min(1).max(24),
  purpose: z.enum(uses).default("retail"),
  pin: pin.or(z.literal("")).default(""),
  exchange: z.boolean().default(false),
  coupon: z.string().trim().toUpperCase().max(30).default(""),
  installation: z.boolean().default(false),
  cod: z.boolean().default(false),
});
export const text = (max = 200) => z.string().trim().min(1).max(max);
export const note = text(800);
export const email = z.email().max(254);
export const revision = z.int().min(1);
export const amount = z.int().min(0).max(100000000000);
export const contact = z.strictObject({
  name: text(100),
  phone,
  pin,
  address: text(360),
  city: text(100),
  email: email.or(z.literal("")).default(""),
  channel: z.enum(["whatsapp", "phone", "website"]),
  version: revision,
});
export const review = z.strictObject({ kind: z.enum(checks), note, version: revision });
export const terms = z.strictObject({
  version: revision,
  delivery: amount,
  installation: amount,
  credit: amount,
  adjustment: z.int().min(-10000000000).max(10000000000),
  cod: z.boolean(),
  reason: note,
  scope: note,
  expires: z.int().positive(),
  location: key,
});
export const decision = z.strictObject({
  version: revision,
  total: amount,
  action: z.enum(["accept", "question", "decline"]),
  note: z.string().trim().max(600).default(""),
});
export const staffSchema = z.strictObject({
  name: text(90),
  active: z.boolean(),
  roles: z.array(z.enum(roles)).min(1).max(roles.length),
  version: z.int().min(0),
  reason: note,
});
export const caseTypes = [
  "contact",
  "callback",
  "survey",
  "quotation",
  "fleet",
  "visit",
  "press",
  "partner",
  "service",
  "warranty",
  "claim",
  "recycling",
  "application",
  "privacy",
  "ownership",
  "return",
  "cancellation",
] as const;
export const intake = z.strictObject({
  kind: z.enum(caseTypes),
  name: text(100),
  phone,
  email: email.or(z.literal("")).default(""),
  message: z.string().trim().max(2400).default(""),
  pin: pin.or(z.literal("")).default(""),
  city: z.string().trim().max(90).default(""),
  company: z.string().trim().max(150).default(""),
  region: z.string().trim().max(90).default(""),
  date: z.iso.date().or(z.literal("")).default(""),
  models: z.array(key).max(25).default([]),
  serials: z.array(text(90)).max(25).default([]),
  files: z.array(key).max(5).default([]),
  quantity: z.int().positive().max(10000).default(1),
  reference: z.string().trim().max(100).default(""),
  job: key.or(z.literal("")).default(""),
  consent: z.literal(true),
});
export type Intake = z.infer<typeof intake>;
