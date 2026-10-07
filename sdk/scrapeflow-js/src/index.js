/**
 * ScrapeFlow JavaScript/TypeScript SDK.
 *
 * Usage:
 *   import ScrapeFlow from "scrapeflow";
 *   const client = new ScrapeFlow({ apiKey: process.env.SCRAPEFLOW_API_KEY });
 *   const page = await client.web.scrape({ url: "https://linear.app" });
 */

export class ScrapeFlowError extends Error {
  constructor(message, { status, code } = {}) {
    super(message);
    this.name = "ScrapeFlowError";
    this.status = status;
    this.code = code;
  }
}

export class RateLimitError extends ScrapeFlowError {
  constructor(message, opts) {
    super(message, opts);
    this.name = "RateLimitError";
    this.retryAfter = opts?.retryAfter;
  }
}

const DEFAULT_BASE_URL = "https://api.scrapeflow.dev";

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export default class ScrapeFlow {
  /**
   * @param {{ apiKey?: string, baseUrl?: string, maxRetries?: number, timeout?: number, fetch?: Function }} opts
   */
  constructor(opts = {}) {
    this.apiKey = opts.apiKey || process.env?.SCRAPEFLOW_API_KEY || "";
    this.baseUrl = (opts.baseUrl || process.env?.SCRAPEFLOW_API_URL || DEFAULT_BASE_URL).replace(/\/$/, "");
    this.maxRetries = opts.maxRetries ?? 3;
    this.timeout = opts.timeout ?? 60000;
    this._fetch = opts.fetch || globalThis.fetch;
    if (!this._fetch) {
      throw new ScrapeFlowError("No fetch available. Use Node 18+ or pass opts.fetch.");
    }

    // Namespaced resources.
    this.web = {
      scrape: this.scrape.bind(this),
      search: this.search.bind(this),
      searchStream: this.searchStream.bind(this),
    };
    this.brand = {
      // placeholder for future /v1/brand
    };
  }

  _headers(extra = {}) {
    const h = { "Content-Type": "application/json", ...extra };
    if (this.apiKey) h["Authorization"] = `Bearer ${this.apiKey}`;
    return h;
  }

  async _request(path, { method = "GET", body } = {}) {
    let attempt = 0;
    while (true) {
      attempt++;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeout);
      try {
        const res = await this._fetch(`${this.baseUrl}${path}`, {
          method,
          headers: this._headers(),
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (res.status === 429 && attempt <= this.maxRetries) {
          const retryAfter = Number(res.headers.get("retry-after")) || attempt * 2;
          await sleep(retryAfter * 1000);
          continue;
        }
        if (res.status >= 500 && attempt <= this.maxRetries) {
          await sleep(Math.min(2 ** attempt * 250, 4000));
          continue;
        }

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg =
            (typeof data.detail === "string" && data.detail) ||
            data.error?.message ||
            `Request failed (${res.status})`;
          if (res.status === 429) {
            throw new RateLimitError(msg, { status: 429, code: "rate_limited" });
          }
          throw new ScrapeFlowError(msg, { status: res.status, code: data.error?.code });
        }
        return data;
      } catch (err) {
        clearTimeout(timer);
        if (err instanceof ScrapeFlowError) throw err;
        if (attempt <= this.maxRetries) {
          await sleep(Math.min(2 ** attempt * 250, 4000));
          continue;
        }
        throw new ScrapeFlowError(err.message || "Network error");
      }
    }
  }

  /** GET /health */
  health() {
    return this._request("/health");
  }

  /** GET /v1/config */
  config() {
    return this._request("/v1/config");
  }

  /** POST /v1/web/scrape — URL → markdown/html/links (no LLM). */
  scrape({ url, formats = { markdown: true, links: true } } = {}) {
    return this._request("/v1/web/scrape", { method: "POST", body: { url, formats } });
  }

  /** POST /v1/web/search — URL → agent pipeline → typed JSON-LD. */
  search({ url, query, industry } = {}) {
    return this._request("/v1/web/search", { method: "POST", body: { url, query, industry } });
  }

  /** POST /v1/extract — alias of the agent pipeline. */
  extract({ url, industry, instructions } = {}) {
    return this._request("/v1/extract", { method: "POST", body: { url, industry, instructions } });
  }

  /**
   * POST /v1/web/search/stream — stream pipeline events (SSE).
   * @param {{url:string, query?:string, industry?:string}} params
   * @param {(event:any)=>void} onEvent
   */
  async searchStream({ url, query, industry } = {}, onEvent) {
    const res = await this._fetch(`${this.baseUrl}/v1/web/search/stream`, {
      method: "POST",
      headers: this._headers(),
      body: JSON.stringify({ url, query, industry }),
    });
    if (!res.ok || !res.body) {
      const data = await res.json().catch(() => ({}));
      throw new ScrapeFlowError(data.detail || `Request failed (${res.status})`, {
        status: res.status,
      });
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let last = null;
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
            const ev = JSON.parse(line.slice(5).trim());
            last = ev;
            onEvent?.(ev);
          } catch {}
        }
      }
    }
    return last; // final "done" event
  }
}
