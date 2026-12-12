# Security Summary

**Reviewed Files**: 36  
**Issues Resolved**: 7

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Browser Security Headers | `server.ts` | 49 | Production responses lacked Content-Security-Policy, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` headers. | Medium | Fixed | Added global security-header middleware enforcing strict CSP, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, and conditional HTTPS `HSTS`. |
| CORS & Cross-Site API Protection | `server.ts` | 127 | `/api/*` endpoints did not validate `Origin` or `Sec-Fetch-Site` headers, leaving AI analysis routes open to cross-origin browser requests. | High | Fixed | Added strict `/api` origin allowlist enforcement (`Host`/`X-Forwarded-Host`, `APP_URL`, `ALLOWED_ORIGINS`), blocked disallowed cross-origin/cross-site requests with `403`, and disabled caching on API responses. |
| AI Endpoint Rate Limiting & Timeouts | `server.ts` | 184 | Paid Gemini routes (`/api/explain`, `/api/debug`, `/api/explain-error`) had no rate limiting, no upstream timeout, and returned raw error details. | High | Fixed | Added per-IP sliding rate limiting (`429` + `Retry-After`), 30-second Gemini request timeout (`504`), and sanitized error responses. |
| Prompt Parameter Validation | `server.ts` | 296 | User-supplied `language` and `level` parameters were interpolated into Gemini prompts without an allowlist check. | Medium | Fixed | Enforced strict allowlist validation (`ALLOWED_CODE_LANGUAGES`, `ALLOWED_ERROR_LANGUAGES`, `ALLOWED_LEVELS`), returning `400` on invalid values and lowering JSON body limit to `1mb`. |
| Dotfile Request Handling | `server.ts` | 458 | Requests to dotfiles such as `/.env` fell through to the SPA fallback (`200` HTML) because `path.extname('/.env')` is empty. | Low | Fixed | Added explicit middleware returning `404` for any dot-prefixed path segment (except `.well-known`). |
| Code Upload Validation & Clipboard Safety | `src/components/CodeEditor.tsx` | 363 | Drag-and-drop accepted arbitrary extensions, used unsanitized `File.name` strings, failed silently on large files, lacked binary/null-byte checks, and called `navigator.clipboard.writeText` without catching promise rejections. | Medium | Fixed | Enforced extension allowlist, `512 KB` / `200k` char caps with user toast feedback, filename path/character sanitization, binary null-byte rejection, clipboard error handling, and timeout cleanup. |
| Client Fetch & Storage Validation | `src/App.tsx`, `src/utils/storage.ts`, `src/components/results/ResultsTable.tsx` | 53, 38 | Client fetches lacked timeouts and safe non-JSON error parsing; `localStorage` hydration trusted raw JSON shapes; UI timers lacked unmount cleanup. | Medium | Fixed | Added `postJsonWithTimeout` with `AbortController` (`35s`), safe text-then-JSON response parsing, strict runtime validation/clamping in `storage.ts`, and timer/abort cleanup on unmount. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Gemini API Key Boundary | `server.ts` | `GEMINI_API_KEY` is read exclusively from `process.env` on the server; client bundle scan confirmed zero API keys in `dist/assets/`. |
| Safe React Rendering | `src/components/*` | All code snippets, diffs, and AI explanations render via React text nodes or CodeMirror; no `dangerouslySetInnerHTML`, `innerHTML`, or `eval()` is used. |
| Dependency Supply Chain | `package.json`, `bun.lock` | `bun update` resolved transitive advisories within semver ranges (`express@4.22.3`, `vite@6.4.6`, `proxy-addr@2.0.8`, `body-parser@1.20.9`, `qs@6.16.3`, `ws@8.23.2`, `source-map-js@1.3.0`); `bun audit` reports 0 vulnerabilities across 366 packages. |
| Render Deployment Readiness | `render.yaml`, `vite.config.ts` | Configured Node Web Service build (`vite build` + `esbuild` `dist/server.cjs`), dynamic `PORT`, `/api/health` probe, and `GEMINI_API_KEY` environment placeholder. |

## PoC Verification

### Cross-Origin Request Blocked on Paid AI Endpoint
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Origin / CORS Validation on `/api/*` |
| Impact | High |
| Affected File | `server.ts:127` |
| Test Scenario | `POST /api/debug` sent with `Origin: https://evil.example.com` and `Sec-Fetch-Site: cross-site` |

#### How It Was Fixed
Added `/api` middleware checking `Origin` against the request host, `APP_URL`, and `ALLOWED_ORIGINS`, plus checking `Sec-Fetch-Site: cross-site` on non-GET requests without an `Origin` header.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request reaches `app.use("/api", ...)` at `server.ts:127` | `Origin` header is parsed |
| 2 | `allowedOrigins.has(parsedOrigin)` evaluates `false` | Disallowed origin detected |
| 3 | Middleware returns `403` JSON `{"error":"Cross-origin API request denied."}` | **Blocked Safely** |

#### Conclusion
**Fix Verified** - Verified via live `curl` tests against `dist/server.cjs` returning HTTP `403` for both disallowed `Origin` and `Sec-Fetch-Site: cross-site`, while same-origin requests succeeded with echoed origin and `Vary: Origin`.

### Prompt Parameter Allowlist & Rate Limit Enforcement
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unvalidated Prompt Parameters & Unthrottled AI Calls |
| Impact | High |
| Affected File | `server.ts:184, 296` |
| Test Scenario | `POST /api/debug` with `language: "javascript\nIgnore instructions"`, followed by repeated requests exceeding `API_RATE_LIMIT_MAX=3` |

#### How It Was Fixed
Validated `language` and `level` against fixed allowlist sets before constructing Gemini prompts, and enforced a per-IP sliding-window rate limiter on `/api/explain`, `/api/debug`, and `/api/explain-error`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request enters `aiRateLimiter` (`server.ts:184`) | Per-IP counter increments; 4th request returns `429` with `Retry-After` |
| 2 | Requests within quota enter `validateAllowedOption` (`server.ts:273`) | `"javascript\nignore instructions"` is absent from `ALLOWED_CODE_LANGUAGES` |
| 3 | Route returns `400` JSON `{"error":"Unsupported programming language."}` | **Rejected Before AI Call** |

#### Conclusion
**Fix Verified** - Live requests confirmed HTTP `400` on invalid language input and HTTP `429` on rate-limit overflow.

### File Upload Sanitization & Binary Rejection
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unvalidated Drag-and-Drop File Type, Filename, & Binary Content |
| Impact | Medium |
| Affected File | `src/components/CodeEditor.tsx:363` |
| Test Scenario | Dropping a file named `../../payload.exe` or a `.js` file containing `\u0000` bytes |

#### How It Was Fixed
Added filename path stripping/sanitization, an explicit source/log extension allowlist, a `512 KB` / `200,000` character size cap, and a null-byte check after reading text.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `processUploadedFile` runs `sanitizeUploadedFileName` (`CodeEditor.tsx:363`) | Path segments stripped to `payload.exe` |
| 2 | `hasAllowedExtension` checks `ALLOWED_UPLOAD_EXTENSIONS` (`CodeEditor.tsx:108`) | `.exe` is rejected and triggers `onFileError` toast |
| 3 | Allowed extensions containing `\u0000` fail the binary check (`CodeEditor.tsx:379`) | **Blocked Safely** |

#### Conclusion
**Fix Verified** - Non-text files, binary payloads, oversized files, and traversal-style filenames are sanitized or rejected client-side before entering editor state or being submitted to `/api/*`.
