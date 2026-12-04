import {
  API_BASE_URL,
  API_KEY_HEADER,
  DEFAULT_NETWORK,
  NETWORK_HEADER,
  type Network,
} from "@/constants/app.constants";

interface ApiEnvelope<T> {
  success: true;
  data: T;
  requestId: string;
  timestamp: string;
}

interface ApiErrorBody {
  success: false;
  statusCode: number;
  error: string;
  message: string | string[];
}

export class ApiError extends Error {
  readonly statusCode: number;
  readonly details?: string | string[];

  constructor(
    statusCode: number,
    message: string,
    details?: string | string[],
  ) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

interface RequestOptions {
  network?: Network;
  apiKey?: string;
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
}

function resolveApiBase(): string {
  const configured = API_BASE_URL.replace(/\/+$/, "");
  if (typeof window !== "undefined") {
    // Route insecure HTTP backend requests through same-origin Next.js proxy
    // when the frontend is served over HTTPS (prevents browser Mixed Content blocks).
    if (
      window.location.protocol === "https:" &&
      configured.startsWith("http://")
    ) {
      return `${window.location.origin}/api/proxy`;
    }
    if (configured.startsWith("/")) {
      return `${window.location.origin}${configured}`;
    }
  }
  return configured;
}

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const base = resolveApiBase();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const full = `${base}${normalizedPath}`;
  const url =
    full.startsWith("http://") || full.startsWith("https://")
      ? new URL(full)
      : new URL(full, "http://localhost");
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return full.startsWith("http://") || full.startsWith("https://")
    ? url.toString()
    : `${url.pathname}${url.search}`;
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    [NETWORK_HEADER]: options.network ?? DEFAULT_NETWORK,
  };
  if (options.apiKey?.trim()) {
    headers[API_KEY_HEADER] = options.apiKey.trim();
  }

  const response = await fetch(buildUrl(path, options.query), {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as
    ApiEnvelope<T> | ApiErrorBody | null;

  if (!response.ok || !payload || payload.success === false) {
    const body = payload as ApiErrorBody | null;
    const message = Array.isArray(body?.message)
      ? body.message.join(", ")
      : (body?.message ?? `Request failed with status ${response.status}.`);
    throw new ApiError(response.status, message, body?.message);
  }

  return payload.data;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}
