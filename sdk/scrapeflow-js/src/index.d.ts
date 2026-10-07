export interface ScrapeFlowOptions {
  apiKey?: string;
  baseUrl?: string;
  maxRetries?: number;
  timeout?: number;
  fetch?: typeof fetch;
}

export interface ScrapeFormats {
  markdown?: boolean;
  html?: boolean;
  links?: boolean;
}

export interface ScrapeResult {
  success: boolean;
  credits_used: number;
  data: {
    url: string;
    markdown?: string;
    html?: string;
    links?: string[];
    metadata: { title?: string; statusCode?: number };
  };
}

export interface PipelineResult {
  success: boolean;
  url: string;
  query?: string | null;
  credits_used: number;
  plan?: Record<string, any>;
  structured_data?: Record<string, any>;
  evaluation?: Record<string, any>;
  error?: string;
}

export interface StreamEvent {
  type: "start" | "step" | "done" | "error";
  node?: string;
  label?: string;
  status?: "done" | "error";
  detail?: string;
  step_ms?: number;
  elapsed_ms?: number;
  latency_ms?: number;
  tokens?: {
    model: string;
    input_tokens: number;
    output_tokens: number;
    cached_tokens: number;
    total_tokens: number;
    cost_usd: number;
    cost_inr: number;
  };
  plan?: Record<string, any>;
  structured_data?: Record<string, any>;
  evaluation?: Record<string, any>;
  research_notes?: string;
  message?: string;
}

export class ScrapeFlowError extends Error {
  status?: number;
  code?: string;
}
export class RateLimitError extends ScrapeFlowError {
  retryAfter?: number;
}

export default class ScrapeFlow {
  constructor(opts?: ScrapeFlowOptions);
  apiKey: string;
  baseUrl: string;

  web: {
    scrape(params: { url: string; formats?: ScrapeFormats }): Promise<ScrapeResult>;
    search(params: { url: string; query?: string; industry?: string }): Promise<PipelineResult>;
    searchStream(
      params: { url: string; query?: string; industry?: string },
      onEvent: (event: StreamEvent) => void
    ): Promise<StreamEvent | null>;
  };

  health(): Promise<{ status: string; service: string }>;
  config(): Promise<Record<string, any>>;
  scrape(params: { url: string; formats?: ScrapeFormats }): Promise<ScrapeResult>;
  search(params: { url: string; query?: string; industry?: string }): Promise<PipelineResult>;
  extract(params: { url: string; industry?: string; instructions?: string }): Promise<PipelineResult>;
  searchStream(
    params: { url: string; query?: string; industry?: string },
    onEvent: (event: StreamEvent) => void
  ): Promise<StreamEvent | null>;
}
