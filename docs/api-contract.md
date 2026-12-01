# NeuroRAG Backend API Contract (Express, M3)

Base URL (local): `http://localhost:5000`

The backend talks to the AI service (M2) at `FASTAPI_URL` (default `http://localhost:8000`). The frontend never calls the AI service directly.

## Rules for the frontend

- Login and verify-otp set an httpOnly cookie named `token` (7 days). Send every request with credentials (`fetch`: `credentials: "include"`, axios: `withCredentials: true`). The backend allows the origin in `FRONTEND_URL` (default `http://localhost:5173`).
- Every error has the same shape: `{ "success": false, "code": "CODE", "message": "text" }`. Show `message`, switch on `code`.
- Passwords must be at least 8 characters. OTPs are 6 digits and expire after 5 minutes.
- Uploads: `.npy` or `.csv`, maximum 50 MB, form-data field name `file`.
- `devOtp` is returned by register, resend-otp and forgot-password only when `DEV_SHOW_OTP=true` (development). It will not exist in production.
- Research `version` is `"v1"` (the model version). Do not hardcode `"v2"`.

## Endpoints

| Area | Method and path | Login | Body or query | Success |
| --- | --- | --- | --- | --- |
| Health | `GET /api/health` | No | none | 200 `{success, message, status}` |
| Auth | `POST /api/auth/register` | No | `{name, email, password}` | 201 `{success, message}` |
| Auth | `POST /api/auth/verify-otp` | No | `{email, otp}` | 200 `{success, message, user}` + cookie |
| Auth | `POST /api/auth/resend-otp` | No | `{email}` | 200 `{success, message}` |
| Auth | `POST /api/auth/login` | No | `{email, password}` | 200 `{success, message, user}` + cookie |
| Auth | `POST /api/auth/logout` | No | none | 200 `{success, message}` |
| Auth | `GET /api/auth/me` | Yes | none | 200 `{success, user}` |
| Auth | `POST /api/auth/forgot-password` | No | `{email}` | 200 `{success, message}` |
| Auth | `POST /api/auth/reset-password` | No | `{email, otp, newPassword}` | 200 `{success, message}` |
| Analysis | `POST /api/signals/analyze` | Yes | form-data `file`, optional `isDemo` | 201 result (below) |
| Results | `GET /api/history?page=1&limit=20` | Yes | query | 200 `{success, page, limit, total, items[]}` |
| Results | `GET /api/results/:id` | Yes | none | 200 result (below) |
| Results | `POST /api/results/:id/ask` | Yes | `{question, language}` | 201 `{success, questionId, resultId, question, language, answer, created_at}` |
| Results | `GET /api/results/:id/questions` | Yes | none | 200 `{success, resultId, items[]}` |
| Results | `POST /api/results/:id/feedback` | Yes | `{helpful: true/false, comment?}` | 200 `{success, message, feedback}` |
| Research | `GET /api/research-summary` | No | none | 200 `{success, version, tabs[]}` |
| Research | `GET /api/research-assets/figures/<file>.png` | No | none | image |
| Account | `DELETE /api/account` | Yes | `{password}` | 200 `{success, message}` |

## Result object

Returned by analyze (201) and get-result (200). Field names follow the AI service.

```json
{
  "success": true,
  "resultId": "...",
  "signalId": "...",
  "model_version": "v1",
  "domain": { "label": "wikipedia", "confidence": 0.55 },
  "retrieved": [{ "rank": 1, "sentence": "...", "score": 0.29, "domain": "wikipedia" }],
  "score_margin": 0.01,
  "is_demo": false,
  "confidence_warning": "text or null",
  "warnings": ["text"],
  "scope_notice": "text",
  "latency_ms": 2101
}
```

Get-result also returns `file_name`, `file_format` and `created_at`. Show `confidence_warning` and `scope_notice` clearly: domain confidence is not sentence-retrieval accuracy, and the prototype is not a medical device.

The AI service does not currently return `signal_preview` (chart data) or `sentiment`. These are not in the result yet.

## Error codes

| Code | HTTP | Meaning |
| --- | --- | --- |
| MISSING_FIELDS | 400 | A required field is missing |
| WEAK_PASSWORD | 400 | Password under 8 characters |
| EMAIL_EXISTS | 409 | A verified account already uses this email |
| OTP_EXPIRED | 400 | Code is older than 5 minutes or does not exist |
| INVALID_OTP | 400 | Wrong code |
| TOO_MANY_ATTEMPTS | 429 | 5 wrong codes; request a new one |
| RESEND_TOO_SOON | 429 | Wait 60 seconds between codes |
| INVALID_CREDENTIALS | 401 | Wrong email or password |
| NOT_VERIFIED | 403 | Verify the email with the OTP first |
| NOT_LOGGED_IN | 401 | No login cookie |
| INVALID_TOKEN | 401 | Cookie expired or invalid |
| USER_NOT_FOUND | 404 | No account for this email |
| RATE_LIMITED | 429 | Too many requests; retry in 15 minutes |
| MISSING_FILE | 400 | No file in the upload |
| INVALID_FORMAT | 400 | File is not .npy or .csv |
| TOO_LARGE | 413 | File over 50 MB |
| UPLOAD_ERROR | 400 | Upload could not be read |
| INVALID_FILE | 400 | AI service: empty or invalid file |
| INVALID_EEG | 422 | AI service: wrong format, shape or data |
| AI_SERVICE_ERROR | 502 | AI service failed |
| AI_SERVICE_UNAVAILABLE | 503 | AI service not reachable |
| RESULT_NOT_FOUND | 404 | Result does not exist or belongs to another user |
| QUESTION_TOO_LONG | 400 | Question over 2000 characters |
| INVALID_QUESTION | 422 | AI service could not process the question |
| COMMENT_TOO_LONG | 400 | Feedback comment over 1000 characters |
| RESEARCH_NOT_FOUND | 404 | research.json is not on the server |
| SERVER_ERROR | 500 | Unexpected backend error |

## Environment variables (backend/.env)

| Variable | Purpose |
| --- | --- |
| `PORT` | Server port (default 5000) |
| `MONGO_URI` | MongoDB Atlas connection string (private, never commit) |
| `JWT_SECRET` | Signs login cookies (private, generate your own) |
| `FRONTEND_URL` | Allowed frontend origin (default `http://localhost:5173`) |
| `FASTAPI_URL` | AI service address (default `http://localhost:8000`) |
| `DEV_SHOW_OTP` | `true` in development only; returns `devOtp` and prints codes |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Real OTP emails (optional in development) |
| `RESEARCH_DIR` | Only if research files are not in `model/research` |
