export interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data: T & { error?: string };
}

const API_TIMEOUT_MS = 32_000;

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
    contentType.includes("text/html") || (trimmed.length > 0 && looksLikeHtml(trimmed));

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
      : `Server returned non-JSON text instead of JSON: "${cleanSnippet}"`;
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
  const isJsonContentType =
    contentType.includes("application/json") || contentType.includes("+json");

  if (!trimmed) {
    return {
      ok: false,
      status,
      data: {
        error: ok
          ? "Server returned an empty response."
          : `Request failed with status ${status}.`,
      } as T & { error?: string },
    };
  }

  // Detect HTML or plain-text error pages before calling JSON.parse
  const startsLikeJsonObject = trimmed.startsWith("{");
  if ((!isJsonContentType && !startsLikeJsonObject) || looksLikeHtml(trimmed)) {
    return {
      ok: false,
      status,
      data: {
        error: summarizeNonJsonBody(status, contentType, rawText),
      } as T & { error?: string },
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
        } as T & { error?: string },
      };
    }

    const record = parsed as Record<string, unknown>;
    if (!ok && typeof record.error !== "string") {
      const fallbackMsg =
        typeof record.message === "string" && record.message.trim()
          ? record.message.trim()
          : `Request failed with status ${status}.`;
      return {
        ok: false,
        status,
        data: { ...record, error: fallbackMsg } as T & { error?: string },
      };
    }

    return {
      ok,
      status,
      data: record as T & { error?: string },
    };
  } catch {
    return {
      ok: false,
      status,
      data: {
        error: summarizeNonJsonBody(status, contentType, rawText),
      } as T & { error?: string },
    };
  }
}

export async function postJsonWithTimeout<T>(
  url: string,
  payload: unknown,
  signal?: AbortSignal
): Promise<ApiResponse<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  const forwardAbort = () => controller.abort();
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

    const rawText = await res.text();
    return parseSafeApiResponse<T>(
      res.status,
      res.ok,
      res.headers.get("content-type"),
      rawText
    );
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("Analysis request timed out. Please try again.");
    }
    if (err instanceof TypeError) {
      throw new Error(
        "Unable to connect to the analysis server. Check your network connection and verify the server is running."
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", forwardAbort);
  }
}
