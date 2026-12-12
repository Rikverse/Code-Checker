export type ApiErrorKind =
  | "network"
  | "timeout"
  | "http"
  | "invalid_content_type"
  | "invalid_json";

export interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data: T & {
    error?: string;
    code?: string;
    field?: string;
    errorKind?: ApiErrorKind;
  };
}

export class ApiCommunicationError extends Error {
  kind: ApiErrorKind;
  status?: number;
  code?: string;

  constructor(
    message: string,
    kind: ApiErrorKind,
    status?: number,
    code?: string
  ) {
    super(message);
    this.name = "ApiCommunicationError";
    this.kind = kind;
    this.status = status;
    this.code = code;
  }
}

const API_TIMEOUT_MS = 32_000;

export function isJsonContentType(contentTypeHeader: string | null): boolean {
  if (!contentTypeHeader) return false;
  return /\bapplication\/(?:[\w.+-]+\+)?json\b/i.test(contentTypeHeader);
}

function looksLikeHtml(text: string): boolean {
  const sample = text.trimStart().slice(0, 200).toLowerCase();
  return (
    sample.startsWith("<!doctype") ||
    sample.startsWith("<html") ||
    sample.startsWith("<head") ||
    sample.startsWith("<body") ||
    sample.startsWith("<title") ||
    sample.startsWith("<")
  );
}

function summarizeNonJsonBody(
  status: number,
  contentType: string,
  rawText: string
): string {
  const trimmed = rawText.trim();
  const isHtml =
    contentType.includes("text/html") ||
    (trimmed.length > 0 && looksLikeHtml(trimmed));

  if (status === 404) {
    return "API endpoint returned an unexpected page (HTTP 404). Verify the backend server is running and /api routes are configured.";
  }
  if (status === 502 || status === 503 || status === 504) {
    return `Analysis service timed out or is temporarily unavailable (HTTP ${status}). Please try again in a moment.`;
  }
  if (status >= 500) {
    return `The backend server encountered an error (HTTP ${status}). Please try again shortly.`;
  }
  if (isHtml) {
    return `Received an HTML page instead of JSON from the API (HTTP ${status}). Verify backend routing and API URL configuration.`;
  }
  if (trimmed) {
    const cleanSnippet = trimmed.replace(/\s+/g, " ").slice(0, 140);
    return status >= 400
      ? `Request failed (HTTP ${status}): ${cleanSnippet}`
      : `Server returned non-JSON Content-Type (${contentType || "unknown"}): "${cleanSnippet}"`;
  }
  return status >= 400
    ? `Request failed with HTTP ${status}.`
    : "Server returned an empty non-JSON response.";
}

export function parseSafeApiResponse<T>(
  status: number,
  ok: boolean,
  contentTypeHeader: string | null,
  rawText: string
): ApiResponse<T> {
  const contentType = (contentTypeHeader || "").toLowerCase();
  const trimmed = rawText.trim();

  // Check Content-Type and HTTP status before attempting JSON.parse
  if (!isJsonContentType(contentTypeHeader)) {
    return {
      ok: false,
      status,
      data: {
        error: summarizeNonJsonBody(status, contentType, rawText),
        errorKind: ok ? "invalid_content_type" : "http",
      } as ApiResponse<T>["data"],
    };
  }

  if (!trimmed) {
    return {
      ok: false,
      status,
      data: {
        error: ok
          ? "Server returned an empty JSON response."
          : `Request failed with HTTP ${status}.`,
        errorKind: ok ? "invalid_json" : "http",
      } as ApiResponse<T>["data"],
    };
  }

  if (looksLikeHtml(trimmed)) {
    return {
      ok: false,
      status,
      data: {
        error: summarizeNonJsonBody(status, contentType, rawText),
        errorKind: ok ? "invalid_content_type" : "http",
      } as ApiResponse<T>["data"],
    };
  }

  try {
    const parsed = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        status,
        data: {
          error: "Server returned an invalid JSON payload structure.",
          errorKind: "invalid_json",
        } as ApiResponse<T>["data"],
      };
    }

    const record = parsed as Record<string, unknown>;
    if (!ok) {
      const errorMessage =
        typeof record.error === "string" && record.error.trim()
          ? record.error.trim()
          : typeof record.message === "string" && record.message.trim()
          ? record.message.trim()
          : `Request failed with HTTP ${status}.`;
      return {
        ok: false,
        status,
        data: {
          ...record,
          error: errorMessage,
          errorKind: "http",
        } as ApiResponse<T>["data"],
      };
    }

    return {
      ok: true,
      status,
      data: record as ApiResponse<T>["data"],
    };
  } catch {
    return {
      ok: false,
      status,
      data: {
        error:
          status >= 400
            ? `Request failed (HTTP ${status}) with malformed JSON error payload.`
            : "Server returned malformed JSON that could not be parsed.",
        errorKind: "invalid_json",
      } as ApiResponse<T>["data"],
    };
  }
}

export async function postJsonWithTimeout<T>(
  url: string,
  payload: unknown,
  signal?: AbortSignal
): Promise<ApiResponse<T>> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, API_TIMEOUT_MS);

  const forwardAbort = () => controller.abort();
  if (signal?.aborted) {
    clearTimeout(timer);
    throw new DOMException("Request aborted", "AbortError");
  }
  signal?.addEventListener("abort", forwardAbort, { once: true });

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const contentType = res.headers.get("content-type");
    const rawText = await res.text();
    return parseSafeApiResponse<T>(res.status, res.ok, contentType, rawText);
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === "AbortError") {
      if (timedOut) {
        throw new ApiCommunicationError(
          "Analysis request timed out. Please try again.",
          "timeout",
          504
        );
      }
      throw err;
    }
    if (err instanceof TypeError) {
      throw new ApiCommunicationError(
        "Unable to connect to the analysis server. Check your network connection and verify the server is running.",
        "network"
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", forwardAbort);
  }
}
