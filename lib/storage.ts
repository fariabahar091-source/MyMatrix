'use client';

// Small helper around localStorage to keep things simple and safe
const KEY = 'mymatrix:appstate:v1';

export function loadState<T>(fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    // Merge with fallback to ensure new keys (added in newer versions)
    // are present even if the stored state is from an older schema.
    if (parsed && typeof parsed === 'object') {
      return { ...(fallback as any), ...(parsed as any) } as T;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function saveState<T>(state: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // ignore write errors
  }
}

export function clearState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
