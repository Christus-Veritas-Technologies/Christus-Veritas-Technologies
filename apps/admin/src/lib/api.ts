import type { AppType } from "server";
import { hc, type ClientResponse } from "hono/client";
import type { SuccessStatusCode } from "hono/utils/http-status";

/** Typed client for the Hono API. Calls go to /api/admin/*, which this app proxies to apps/server. */
export const api = hc<AppType>("/api").admin;

export class ApiError extends Error {
  constructor(public status: number, public errors: Record<string, string>) {
    super(errors.form ?? Object.values(errors)[0] ?? "Something went wrong.");
  }
}

type Success<R> = R extends ClientResponse<infer T, infer S, "json"> ? (S extends SuccessStatusCode ? T : never) : never;

/** Awaits a client call and returns its success body, or throws an ApiError with per-field messages. */
export async function call<R extends ClientResponse<unknown, number, string>>(request: Promise<R>): Promise<Success<R>> {
  let res: R;
  try {
    res = await request;
  } catch {
    throw new ApiError(0, { form: "Can't reach the server. Check your connection." });
  }
  const body = (await res.json().catch(() => null)) as { errors?: Record<string, string> } | null;
  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
    }
    throw new ApiError(res.status, body?.errors ?? { form: "Something went wrong. Please try again." });
  }
  return body as Success<R>;
}

/** Field errors from a failed mutation, for showing next to inputs. */
export const errorsOf = (e: unknown): Record<string, string> => (e instanceof ApiError ? e.errors : e ? { form: "Something went wrong." } : {});
