// Thin client for the ScrapeFlow FastAPI backend.
// Default: same-origin "/sf-api" — the Next server rewrites it to the backend
// (see next.config.mjs). This means the browser only ever calls the site's own
// HTTPS origin: no port in the URL, no mixed-content errors.
// Override with NEXT_PUBLIC_SCRAPEFLOW_API_URL to hit the backend directly.
function resolveApiUrl() {
  const explicit = process.env.NEXT_PUBLIC_SCRAPEFLOW_API_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  return "/sf-api";
}

export const API_URL = resolveApiUrl();

async function req(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = body?.detail || body?.error || `Request failed (${res.status})`;
    throw new Error(typeof msg === "string" ? msg : JSON.stringify(msg));
  }
  return body;
}

export async function checkHealth() {
  try {
    const res = await fetch(`${API_URL}/health`, { cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function getConfig() {
  try {
    const res = await fetch(`${API_URL}/v1/config`, { cache: "no-store" });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export function exportToSheet(structuredData, spreadsheetId) {
  return req("/v1/sheets/export", {
    method: "POST",
    body: JSON.stringify({ structured_data: structuredData, spreadsheet_id: spreadsheetId }),
  });
}

export function scrape(url, formats = { markdown: true, links: true }) {
  return req("/v1/web/scrape", {
    method: "POST",
    body: JSON.stringify({ url, formats }),
  });
}

export function search(url, query, industry) {
  return req("/v1/web/search", {
    method: "POST",
    body: JSON.stringify({ url, query, industry }),
  });
}

// Streams the agent pipeline step-by-step via SSE. Calls onEvent per event.
export async function streamSearch({ url, query, industry }, onEvent) {
  const res = await fetch(`${API_URL}/v1/web/search/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, query, industry }),
  });
  if (!res.ok || !res.body) {
    let msg = `Request failed (${res.status})`;
    try {
      const b = await res.json();
      msg = b.detail || msg;
    } catch {}
    throw new Error(msg);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() || "";
    for (const part of parts) {
      const line = part.trim();
      if (line.startsWith("data:")) {
        try {
          onEvent(JSON.parse(line.slice(5).trim()));
        } catch {}
      }
    }
  }
}

export function extract(url, industry, instructions) {
  return req("/v1/extract", {
    method: "POST",
    body: JSON.stringify({ url, industry, instructions }),
  });
}
