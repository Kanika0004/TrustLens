export const API_BASE = (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:8000';
export const API_V1 = `${API_BASE}/api/v1`;

export async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit & { timeoutMs?: number } = {}) {
  const { timeoutMs = 30000, ...rest } = init;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const resp = await fetch(input, { ...rest, signal: ctrl.signal });
    return resp;
  } finally {
    clearTimeout(timer);
  }
}
