import { zValidator } from "@hono/zod-validator";
import type { ValidationTargets } from "hono";
import type { z } from "zod";

/** First message per field. Nested paths are dotted, e.g. "items.0.unitPrice". */
export function issuesToErrors(error: { issues: readonly { path: readonly PropertyKey[]; message: string }[] }): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.map(String).join(".") : "form";
    out[key] ??= issue.message;
  }
  return out;
}

/** zValidator that answers bad input with `{ ok: false, errors }` and a 400, the shape every front end reads. */
export const validate = <T extends z.ZodType, Target extends keyof ValidationTargets>(target: Target, schema: T) =>
  zValidator(target, schema, (result, c) => {
    if (!result.success) return c.json({ ok: false as const, errors: issuesToErrors(result.error) }, 400);
  });

export const fail = (form: string) => ({ ok: false as const, errors: { form } });
