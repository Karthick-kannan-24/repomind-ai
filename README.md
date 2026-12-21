# 🧠 RepoMind AI

**RepoMind AI** is a full-stack repository intelligence platform that analyzes public GitHub repositories with multiple AI engineering agents. It produces a health score, architecture and code-quality insights, security findings, UI/UX observations, evidence-backed recommendations, and a searchable analysis history.

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5%20%2F%207-3178C6?logo=typescript)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)
![Google Gemini](https://img.shields.io/badge/Google-Gemini-4285F4)

</div>

---

## 📸 Screenshots

Use the side links to jump to a screenshot, or scroll horizontally through the gallery.

<div style="display: flex; align-items: flex-start; gap: 20px; padding: 12px 0;">
  <nav aria-label="Screenshot navigation" style="display: flex; flex-direction: column; gap: 8px; min-width: 150px;">
    <a href="#screenshot-homepage">Landing page</a>
    <a href="#screenshot-homepage-2">Landing page 2</a>
    <a href="#screenshot-signin">Sign in</a>
    <a href="#screenshot-signup">Sign up</a>
    <a href="#screenshot-dashboard">Dashboard</a>
    <a href="#screenshot-copied-repo">Copied existing repository</a>
    <a href="#screenshot-repo">Repository page</a>
    <a href="#screenshot-analyze">Repository analysis</a>
    <a href="#screenshot-analysis-overview">Analysis overview</a>
    <a href="#screenshot-agent-completed">Analysis completed</a>
    <a href="#screenshot-scan-details">Repository scan details</a>
    <a href="#screenshot-security">Security overview</a>
  </nav>
  <div aria-label="Application screenshots" style="display: flex; flex: 1; gap: 16px; min-width: 0; overflow-x: auto; padding-bottom: 12px; scroll-snap-type: x mandatory;">
    <a id="screenshot-homepage" href="#screenshot-homepage" style="flex: 0 0 700px; scroll-snap-align: start;"><img src="./public/images/homepage.png" alt="Homepage" width="700" /></a>
    <a id="screenshot-homepage-2" href="#screenshot-homepage-2" style="flex: 0 0 700px; scroll-snap-align: start;"><img src="./public/images/homepage-2.png" alt="Homepage 2" width="700" /></a>
    <a id="screenshot-signin" href="#screenshot-signin" style="flex: 0 0 700px; scroll-snap-align: start;"><img src="./public/images/signin%20page.png" alt="Sign in page" width="700" /></a>
    <a id="screenshot-signup" href="#screenshot-signup" style="flex: 0 0 700px; scroll-snap-align: start;"><img src="./public/images/signup%20page.png" alt="Sign up page" width="700" /></a>
    <a id="screenshot-dashboard" href="#screenshot-dashboard" style="flex: 0 0 700px; scroll-snap-align: start;"><img src="./public/images/dashboard%20page.png" alt="Dashboard" width="700" /></a>
    <a id="screenshot-copied-repo" href="#screenshot-copied-repo" style="flex: 0 0 700px; scroll-snap-align: start;"><img src="./public/images/copied%20github%20repo.png" alt="Copied GitHub repository" width="700" /></a>
    <a id="screenshot-repo" href="#screenshot-repo" style="flex: 0 0 700px; scroll-snap-align: start;"><img src="./public/images/repo%20page.png" alt="Repository page" width="700" /></a>
    <a id="screenshot-analyze" href="#screenshot-analyze" style="flex: 0 0 700px; scroll-snap-align: start;"><img src="./public/images/analyze%20page.png" alt="Analyze page" width="700" /></a>
    <a id="screenshot-analysis-overview" href="#screenshot-analysis-overview" style="flex: 0 0 700px; scroll-snap-align: start;"><img src="./public/images/analyze%20overview.png" alt="Analysis overview" width="700" /></a>
    <a id="screenshot-agent-completed" href="#screenshot-agent-completed" style="flex: 0 0 700px; scroll-snap-align: start;"><img src="./public/images/agent%20completed.png" alt="Completed agent analysis" width="700" /></a>
    <a id="screenshot-scan-details" href="#screenshot-scan-details" style="flex: 0 0 700px; scroll-snap-align: start;"><img src="./public/images/scan%20repo%20details.png" alt="Repository scan details" width="700" /></a>
    <a id="screenshot-security" href="#screenshot-security" style="flex: 0 0 700px; scroll-snap-align: start;"><img src="./public/images/security%20page.png" alt="Security page" width="700" /></a>
  </div>
</div>

---

## ✨ Features

### 🔐 Authentication and account security
- Username, email, and password sign-up
- Email verification through SendLiberty; users must verify their address before signing in
- Secure sign-in with an HTTP-only authentication cookie
- Password change for authenticated users
- Forgot-password and reset-password flow
- Password-reset email delivery through Resend
- Argon2 password hashing and JWT token-version invalidation
- Protected dashboard routes and API endpoints
- Account profile and membership details

### 🧪 Repository analysis
- Submit any public GitHub repository URL
- Fetch repository metadata and source files
- Detect the repository technology stack
- Filter and prioritize relevant source files
- Run four specialized AI agents:
  - **Security Agent** — vulnerabilities and security risks
  - **Architecture Agent** — structure and design decisions
  - **Code Quality Agent** — maintainability and best practices
  - **UI/UX Agent** — interface, accessibility, and responsive design
- Skip UI/UX analysis when no frontend interface files are detected
- Deduplicate findings and validate supporting evidence
- Assess finding confidence and generate recommendations
- Produce a final health score and severity distribution

### 📊 Dashboard and reports
- Overview of repositories, findings, health, and recent activity
- Health-score and severity visualizations
- Latest 20 saved repository analyses
- Repository and status search/filter controls
- Detailed report view with agent activity and findings
- Scan progress and completed/failed/partial analysis states
- Security overview filtered by severity

### 🔔 Background jobs and notifications
- Queue-based repository analysis
- Worker polling every two seconds
- Up to two concurrent analyses
- Automatic recovery after service interruptions
- Analysis timeout protection
- Live job progress and current-step updates
- Queued, running, completed, and failed notifications
- Read, clear, and mark-all-read notification actions

---

## 🏗️ Project architecture

```text
Browser
  │
  ▼
Next.js 16 frontend
  │  /api/* requests
  ▼
Next.js catch-all proxy
  │
  ▼
Express 5 REST API
  ├── Authentication
  ├── Repository scanning
  ├── Analysis jobs
  ├── AI agent orchestration
  └── Notifications
       │
       ├── PostgreSQL + Prisma
       ├── GitHub REST API
       ├── Google Gemini
       ├── SendLiberty email verification
       └── Resend password-reset email
```

The Next.js frontend never connects directly to the backend from the browser. Requests to `/api/*` are forwarded by [src/app/api/[...path]/route.ts](src/app/api/[...path]/route.ts) to the Express server configured by `API_URL`.

---

## 🔄 Analysis flow

1. **Authenticate** — The user signs in or signs up. The API issues an HTTP-only cookie.
2. **Submit repository** — The dashboard sends a GitHub URL to `POST /api/analysis/analyze`.
3. **Queue job** — The API validates the URL and creates a `PENDING` analysis job.
4. **Dispatch worker** — The background worker claims the job and marks it `RUNNING`.
5. **Scan repository** — The backend fetches repository metadata and relevant source files from GitHub.
6. **Detect stack** — Repository context, package files, and technology signals are collected.
7. **Run agents** — Security, architecture, quality, and applicable UI/UX agents inspect the source.
8. **Process findings** — Evidence is checked, duplicates are removed, and confidence is assessed.
9. **Generate report** — A health score, metrics, recommendations, and severity distribution are produced.
10. **Persist results** — Prisma saves the report and links it to the completed job.
11. **Notify user** — The frontend polls job and notification endpoints and shows the final report.

---

## 🧰 Technology stack

| Area | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| UI | Tailwind CSS 4, Radix UI, Lucide, Motion |
| Charts | Recharts |
| Backend | Express 5, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| Authentication | JWT, HTTP-only cookies, Argon2 |
| AI | Google Gemini through `@google/genai` |
| GitHub | GitHub REST API through `@octokit/rest` |
| Email verification | SendLiberty |
| Password-reset email | Resend |
| Validation | Zod |
| Security headers | Helmet |
| Testing | Vitest |

---

## 📁 Repository structure

```text
repomind-ai/
├── src/
│   ├── app/
│   │   ├── (marketing)/          # Landing page
│   │   ├── signin/               # Sign-in
│   │   ├── signup/               # Sign-up
│   │   ├── forgot-password/      # Password reset request
│   │   ├── reset-password/       # Password reset
│   │   ├── dashboard/
│   │   │   ├── page.tsx          # Dashboard overview
│   │   │   ├── repositories/     # Start repository analysis
│   │   │   ├── analyses/         # History and detailed reports
│   │   │   ├── security/         # Security overview
│   │   │   └── settings/         # Profile and password settings
│   │   └── api/[...path]/        # Server-side API proxy
│   ├── components/
│   │   ├── analysis/             # Progress, findings, and agent views
│   │   ├── dashboard/            # Sidebar, topbar, metrics, navigation
│   │   ├── auth/                 # Route guards
│   │   └── ui/                   # Reusable interface components
│   ├── hooks/                    # Analysis and responsive hooks
│   ├── lib/                      # API client and utilities
│   └── types/                    # Shared frontend types
├── api/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── src/
│       ├── ai/
│       │   ├── agents/           # Specialized AI agents
│       │   ├── providers/        # Gemini provider
│       │   └── evaluation/       # Finding evaluation utilities
│       ├── modules/
│       │   ├── auth/
│       │   ├── repository/
│       │   ├── analysis/
│       │   └── notifications/
│       ├── middleware/
│       ├── config/
│       └── utils/
├── next.config.ts
├── package.json
└── .env.example
```

---

## 🚀 Getting started

### Prerequisites

- **Node.js 20 or newer**
- **npm**
- **Docker** with the Docker Compose plugin
- A **Google Gemini API key**
- A **SendLiberty API key and sender email** for signup verification emails
- Recommended: a **GitHub personal access token** for higher API limits
- Optional: a **Resend API key and verified sender** for password-reset emails

### 1. Clone the repository

```bash
git clone https://github.com/Karthick-kannan-24/repomind-ai.git
cd repomind-ai
```

### 2. Start PostgreSQL with Docker

```bash
docker compose up -d
```

The included `docker-compose.yml` starts PostgreSQL 17 on `localhost:5432` and creates the `repomind` database and user. Its local development credentials are already reflected in the example `DATABASE_URL`. To stop the database without removing its data, run `docker compose down`.

### 3. Install dependencies

```bash
npm install
cd api
npm install
cd ..
```

### 4. Configure environment variables

Create the frontend environment file:

```bash
cp .env.example .env.local
```

Create the backend environment file:

```bash
cp api/.env.example api/.env
```

The frontend `.env.local` should contain:

```env
API_URL=http://localhost:5001
```

In `api/.env`, set `GEMINI_API_KEY`, `JWT_SECRET`, `SENDLIBERTY_API_KEY`, and `SENDLIBERTY_FROM`. The example file already has the Docker PostgreSQL connection string; keep it as-is when using the included Compose service. Signup sends an email verification link through SendLiberty, and users must verify their email before signing in.

| Variable | Required | Description |
|---|---:|---|
| `PORT` | No | Express server port. Default: `5001` |
| `NODE_ENV` | No | Use `development` locally or `production` when deployed |
| `CLIENT_URL` | Yes | Frontend origin, for example `http://localhost:3000` |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Long random secret used for authentication |
| `GEMINI_API_KEY` | Yes | Google Gemini API key |
| `GEMINI_MODEL` | No | Gemini model name; defaults to `gemini-3.6-flash` |
| `GITHUB_TOKEN` | Recommended | GitHub personal access token for higher API limits; public-repository access works without it, subject to GitHub's lower unauthenticated limits |
| `SENDLIBERTY_API_KEY` | Yes | SendLiberty API key used to send signup verification emails |
| `SENDLIBERTY_FROM` | Yes | Sender email address configured with SendLiberty |

Example backend configuration:

```env
DATABASE_URL=postgresql://repomind:repomind_local_dev@localhost:5432/repomind?schema=public
JWT_SECRET=replace_with_a_long_random_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.6-flash
# Recommended; omit if you want to use GitHub's unauthenticated API limit.
GITHUB_TOKEN=your_github_token
SENDLIBERTY_API_KEY=your_sendliberty_api_key
SENDLIBERTY_FROM=verified-sender@example.com
```

Generate the `JWT_SECRET` locally with:

```bash
openssl rand -base64 32
```

Do not commit `.env.local` or `api/.env`.

### 5. Generate Prisma Client and apply database migrations

Run these commands from the `api/` directory:

```bash
cd api
npx prisma generate
npx prisma migrate deploy
```

`prisma generate` creates the client used by the API, and `prisma migrate deploy` applies the checked-in migrations to the Docker database. Wait until PostgreSQL is healthy before running the migration command. When you change the Prisma schema during development, create and apply a migration with:

```bash
npx prisma migrate dev
```

### 6. Start the application

In one terminal, start the backend from the `api/` directory:

```bash
cd api
npm run dev
```

In a second terminal, start the frontend from the repository root:

```bash
npm run dev
```

Open:

- Frontend: http://localhost:3000
- Backend health check: http://localhost:5001/api/health

Create an account, sign in, and submit a **public GitHub repository URL** from the dashboard to run an analysis. Gemini API access is needed for the AI analysis.

---

## 🧪 Available commands

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create a production frontend build |
| `npm run start` | Start the production frontend server |
| `npm run lint` | Run ESLint |

### Backend

Run these from `api/`:

| Command | Description |
|---|---|
| `npm run dev` | Start Express with TypeScript hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Start the compiled API |
| `npm test` | Run the Vitest test suite |
| `npx prisma studio` | Open the Prisma database browser |

---

## 🌐 API overview

All frontend API calls use `/api/*`; the Next.js proxy forwards them to the Express backend.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/signup` | Create an account |
| `POST` | `/api/auth/login` | Sign in and set the auth cookie |
| `GET` | `/api/auth/me` | Get the current authenticated user |
| `POST` | `/api/auth/logout` | Clear the auth cookie |
| `POST` | `/api/auth/change-password` | Change the authenticated user's password |
| `GET` | `/api/auth/verify-email` | Verify an account using the email link |
| `POST` | `/api/auth/resend-verification` | Resend the verification email |
| `POST` | `/api/auth/forgot-password` | Send a password-reset email |
| `GET` | `/api/auth/validate-reset-token` | Validate a reset token |
| `POST` | `/api/auth/reset-password` | Reset a password with a valid token |

### Repositories and analysis

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/repositories/connect` | Validate and connect a repository |
| `POST` | `/api/repositories/scan` | Scan repository metadata and source |
| `POST` | `/api/analysis/analyze` | Queue a repository analysis |
| `GET` | `/api/analysis` | Get recent saved analyses |
| `GET` | `/api/analysis/:id` | Get one complete analysis report |
| `GET` | `/api/analysis/security` | Get the security findings overview |
| `GET` | `/api/analysis/jobs` | Get analysis jobs |
| `GET` | `/api/analysis/jobs/:id` | Get one analysis job |

### Notifications

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/notifications` | Get notifications and unread count |
| `PATCH` | `/api/notifications/:id/read` | Mark one notification as read |
| `PATCH` | `/api/notifications/read-all` | Mark all notifications as read |
| `DELETE` | `/api/notifications` | Clear notifications |

---

## 🗄️ Database models

The Prisma schema contains:

- **User** — credentials, profile, token version, and owned records
- **Analysis** — repository URL, status, health score, findings, and report JSON
- **AnalysisJob** — queue state, progress, step, timing, error, and result link
- **PasswordResetToken** — hashed reset token, expiration, and owner
- **EmailVerificationToken** — hashed verification token, expiration, and owner
- **Notification** — user/job notification state and read status

`ON DELETE CASCADE` removes dependent records for users and jobs; an analysis remains separate from a job unless the job is linked by `analysisId`.

---

## 📊 Report contents

A completed repository report can include:

- Repository name, description, URL, default branch, and scan statistics
- Detected technology stack
- Overall and per-agent status
- Health score
- Total findings and severity distribution
- Architecture observations
- Security vulnerabilities
- Code-quality issues
- UI/UX findings
- Evidence for each finding
- Confidence assessment
- Verification state
- Prioritized recommendations
- Agent execution duration and status

---

## 🛡️ Security notes

- Authentication cookies are HTTP-only and use `Secure` in production
- Passwords are hashed with Argon2
- JWT secrets should be long, random, and environment-specific
- API requests are protected with Helmet and CORS configuration
- Express responses are limited to a 1 MB JSON request body
- Analysis and password-reset endpoints have rate limit middleware
- GitHub repository URLs are validated server-side
- Repository-source redaction utilities help prevent sensitive content leakage
- Never commit real `.env`, database credentials, API keys, or tokens

---

## 🧭 Typical user flow

```text
Visit landing page
       │
       ▼
Sign up or sign in
       │
       ▼
Open repository dashboard
       │
       ▼
Enter public GitHub URL
       │
       ▼
Queue background analysis
       │
       ▼
Follow live progress
       │
       ▼
Open detailed report
       │
       ├── Review architecture
       ├── Review code quality
       ├── Review security findings
       ├── Review UI/UX findings
       └── Use remediation recommendations
```

---

## 🏭 Production build

### Build the backend

```bash
cd api
npm run build
npm start
```

### Build the frontend

```bash
npm run build
npm start
```

In production, set `NODE_ENV=production`, `CLIENT_URL` to the deployed frontend origin, `API_URL` to the reachable backend URL, a secure `JWT_SECRET`, and a real PostgreSQL connection string.

---

## 🤝 Contributing

1. Create a feature branch from the current development branch.
2. Keep frontend changes in `src/` and backend changes in `api/src/`.
3. Add or update Vitest coverage for behavior changes.
4. Run frontend lint/build and backend tests/build before opening a pull request.
5. Do not commit generated build folders, environment files, or secrets.

---

## Author

**Karthick Kannan R.**

Senior Web Developer | Node.js | Express.js | Next.js | React.js | Laravel

🔗 GitHub: [Karthick-kannan-24](https://github.com/Karthick-kannan-24)

🔗 LinkedIn: [Karthick Kannan R.](https://www.linkedin.com/in/karthick-kannan-2421997/)

## 📄 License

This project was developed as part of a technical assessment.
