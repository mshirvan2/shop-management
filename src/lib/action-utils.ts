import { z } from "zod";

export type ActionResult<T = unknown> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export function ok<T>(data: T, message?: string): ActionResult<T> {
  return { success: true, data, message };
}

export function fail(error: string, fieldErrors?: Record<string, string[]>): ActionResult<never> {
  return { success: false, error, fieldErrors };
}

export function parseOr<S extends z.ZodTypeAny>(
  schema: S,
  input: unknown
): { ok: true; data: z.infer<S> } | { ok: false; result: ActionResult<never> } {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      result: fail("Validation failed", parsed.error.flatten().fieldErrors as Record<string, string[]>),
    };
  }
  return { ok: true, data: parsed.data };
}

/** Deeply serialize Mongoose documents / ObjectIds / Dates to plain JSON for client components. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serialize<T = any>(value: unknown): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
