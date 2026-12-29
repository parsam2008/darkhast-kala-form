import { z } from "zod";

export const normalizeLoginIdentifier = (value: string): string =>
  value.normalize("NFKC").trim().toLowerCase();

const passwordSchema = z.string().min(1).max(1024);

export const loginRequestSchema = z.object({
  loginId: z.string().trim().min(1).max(254).transform(normalizeLoginIdentifier),
  password: passwordSchema,
});
