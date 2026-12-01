# NeuroRAG Backend (Express + MongoDB)

The Node.js and Express backend for NeuroRAG. It handles sign-up with OTP, login, EEG file upload, saved results, follow-up questions, feedback and the research panel content. It talks to the AI service (FastAPI, built by M2) for predictions and answers. The frontend never calls the AI service directly.

## What it does

| Area | What it provides |
| --- | --- |
| Auth | Register with email OTP, verify, resend, login, logout, `/me`, forgot and reset password |
| Analysis | Upload a `.npy` or `.csv` EEG file (max 50 MB), forward it to the AI service, save the result |
| Results | History, one saved result, follow-up questions and answers, feedback |
| Research | Serves `model/research/research.json` and its figures for the research side panel |
| Account | Delete the account with all uploaded files, results, questions and feedback |

Full request and response details: [`docs/api-contract.md`](../docs/api-contract.md). A Postman collection with every endpoint is shared with the team.

## Requirements

- Node.js 20 or newer (tested on Node 24)
- A MongoDB Atlas cluster, with your IP allowed under Network Access
- The AI service running for analysis and answers (see `ai-service/`)

## Setup

1. Install the packages:

   ```
   cd backend
   npm install
   ```

2. Create your own `.env` from the template and fill it in:

   ```
   copy .env.example .env
   ```

   Never commit `.env`. Generate your own `JWT_SECRET`:

   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Start the AI service in another terminal (see `ai-service/README.md`), then start the backend:

   ```
   npm start
   ```

   For auto-restart while developing: `npm run dev`.

4. Check it: open `http://localhost:5000/api/health`. It should return `{"success":true,"message":"NeuroRAG backend is running!","status":"OK"}`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | Server port (default `5000`) |
| `MONGO_URI` | MongoDB Atlas connection string, database name `neurorag` |
| `JWT_SECRET` | Signs the login cookie |
| `FRONTEND_URL` | The one allowed frontend origin (default `http://localhost:5173`) |
| `FASTAPI_URL` | AI service address (default `http://localhost:8000`) |
| `NODE_ENV` | `production` on the deployed server |
| `DEV_SHOW_OTP` | `true` in development only: prints OTPs and returns `devOtp`. Leave it out in production |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Real OTP emails. If missing, no email is sent |
| `RESEARCH_DIR` | Only if `research.json` is not in `model/research` |

## Folder structure

```
backend/
├── config/        database connection
├── controllers/   route logic (auth, signals, results, questions, feedback, account, research)
├── middleware/    login check, rate limits, input checks
├── models/        User, Otp, Signal, Result, Question, Feedback
├── routes/        URL to controller mapping
├── tests/         automated API tests
├── utils/         email sending
├── uploads/       uploaded EEG files (not committed)
└── server.js      app entry point
```

## Tests

Start the backend with `DEV_SHOW_OTP=true` (and no `SMTP_*` values, so no real emails go out), then in a second terminal:

```
npm test
```

The 26 checks create and delete a temporary account. They use most of the login and OTP rate limits, so restart the backend before running them a second time. The AI service is not needed.

## Security

- Passwords and OTPs are stored hashed (bcrypt). OTPs expire after 5 minutes and allow 5 wrong tries.
- Login uses a JWT in an `httpOnly` cookie. Only the configured frontend origin is allowed (CORS with credentials).
- Rate limits: login 10 per 15 minutes, OTP and password routes 20, uploads 20, questions 30 (per IP).
- Users can only read their own results. Uploads are checked for type and size, saved under random names, and are not served publicly.
- `helmet`, a 100 KB JSON limit, database filter sanitising and text-only input checks are on.

## Known limitations

- Logout clears the cookie but does not cancel a copied token until it expires (7 days). There is no refresh token.
- Rate limit counters are kept in memory, so they reset when the server restarts and are per server instance.
- Uploaded files are stored on the server disk. On hosts with temporary disks, files can disappear after a restart. The saved results stay in the database.
- The AI service returns no `signal_preview` (chart data) and no sentiment yet, so the result object does not include them.
- Retrieval is based on EEG similarity to a known sentence bank. Domain confidence is not sentence retrieval accuracy. This prototype is not a medical device and does not read private thoughts.
