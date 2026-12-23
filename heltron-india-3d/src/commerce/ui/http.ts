"use client";
import { useEffect, useRef, useState } from "react";
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
  }
}
let current: Promise<{ csrf: string; emulator: boolean }> | undefined;
export function session() {
  if (!current)
    current = get<{ csrf: string; emulator: boolean }>("/context").catch((e) => {
      current = undefined;
      throw e;
    });
  return current;
}
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch("/api" + path, {
      cache: "no-store",
      credentials: "same-origin",
      signal: AbortSignal.timeout(25000),
      ...init,
    });
  } catch {
    throw new ApiError("Check your connection and try again. Your input is still here.", 0, "offline");
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    if (json?.code === "csrf") current = undefined;
    throw new ApiError(
      json?.error || "We could not complete that request. Please retry.",
      res.status,
      json?.code ?? "unknown",
    );
  }
  return json as T;
}
export const get = <T>(path: string) => request<T>(path);
export async function send<T = Record<string, unknown>>(
  path: string,
  body: unknown,
  key = crypto.randomUUID() as string,
  method = "POST",
) {
  if (process.env.NEXT_PUBLIC_HELTRON_READ_ONLY === "true")
    throw new ApiError("This preview cannot save requests. No information was sent.", 503, "preview");
  const { csrf } = await session();
  const binary = body instanceof File;
  const result = await request<T>(path, {
    method,
    headers: {
      "Content-Type": binary ? "application/octet-stream" : "application/json",
      "X-Heltron-CSRF": csrf,
      "Idempotency-Key": key,
    },
    body: binary ? body : JSON.stringify(body),
  });
  if (method === "DELETE") current = undefined;
  return result;
}
export function failure(error: unknown) {
  return error instanceof Error ? error.message : "Please try again.";
}
export function useAction() {
  const [pending, setBusy] = useState(false),
    [error, setError] = useState("");
  const last = useRef({ json: "", key: "" }),
    lock = useRef(false);
  async function run(action: (k: string) => Promise<void>, data: unknown = "") {
    if (lock.current) return;
    const json = JSON.stringify(data);
    if (!last.current.key || last.current.json !== json) last.current = { json, key: crypto.randomUUID() };
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await action(last.current.key);
      last.current = { json: "", key: "" };
    } catch (e) {
      setError(failure(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return { pending, error, run, setError };
}
export function useData<T>(path: string | null) {
  const [n, refresh] = useState(0);
  const [state, set] = useState<{ path: string; data?: T; error?: ApiError; busy: boolean }>({
    path: "",
    busy: true,
  });
  useEffect(() => {
    if (!path) return;
    let valid = true;
    set((prev) => ({
      ...prev,
      path,
      busy: true,
      error: undefined,
      data: prev.path === path ? prev.data : undefined,
    }));
    get<T>(path)
      .then((data) => {
        if (valid) set({ path, data, busy: false });
      })
      .catch((error) => {
        if (valid) set({ path, error, busy: false });
      });
    return () => {
      valid = false;
    };
  }, [path, n]);
  return {
    data: path === state.path ? state.data : undefined,
    busy: !!path && (state.busy || path !== state.path),
    error: path === state.path ? state.error : undefined,
    reload: () => refresh((i) => i + 1),
  };
}
export function fields(form: HTMLFormElement) {
  return Object.fromEntries([...new FormData(form).entries()].map(([k, v]) => [k, String(v).trim()]));
}
