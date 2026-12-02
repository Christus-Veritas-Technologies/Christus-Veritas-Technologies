"use client";
import { useDeferredValue } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** A URL search param as state, so filters survive reloads and back/forward. */
export function useParam(key: string, fallback = ""): [string, (v: string) => void] {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const value = params.get(key) ?? fallback;
  const set = (v: string) => {
    const next = new URLSearchParams(params);
    if (v && v !== fallback) next.set(key, v); else next.delete(key);
    const qs = next.toString();
    router.replace(`${path}${qs ? `?${qs}` : ""}` as never, { scroll: false });
  };
  return [value, set];
}

/** Search text that only hits the API once typing settles. */
export const useSearch = (value: string) => useDeferredValue(value.trim());
