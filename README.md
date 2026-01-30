# Quota Frontend

A Next.js (App Router) frontend written in TypeScript that provides the web UI for the Quota application. It integrates with an external backend API (configurable via env var) and supports Google OAuth sign-in. The app also exposes a serverless API route to generate pre-signed AWS S3 upload URLs.

> Note: This README was generated based on the repository contents on 2025-12-08. If something looks outdated or incorrect, please update it and open a PR. Do not invent unknowns; TODOs are included where details were not present in the repo.

## Overview
- Framework: Next.js 15 (App Router, `app/` directory)
- Language: TypeScript + React 19
- Styling: Tailwind CSS v4 (PostCSS)
- HTTP client: Axios
- Auth: Google OAuth (client-side initiation)
- File uploads: AWS S3 via pre-signed URLs (serverless API route under `app/api/s3-presign`)
- Package manager: npm (presence of `package-lock.json`)

## Requirements
- Node.js: Next.js 15 typically requires Node 18.18+ (or Node 20+ recommended).
  - TODO: Confirm exact Node version support for this project.
- npm 9+ recommended (ships with recent Node versions).

## Getting Started
1. Clone the repository
   ```bash
   git clone <repo-url>
   cd Quota_frontend
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Configure environment variables
   - Create a `.env.local` file in the project root and set the required variables (see "Environment Variables" below).
   - IMPORTANT: Never commit secrets to version control. See Security notes.

4. Run the development server
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 in your browser.

5. Build for production
   ```bash
   npm run build
   ```

6. Start the production server (after build)
   ```bash
   npm start
   ```

## Scripts
Defined in `package.json`:
- `npm run dev` — Start Next.js dev server
- `npm run build` — Build the production bundle
- `npm start` — Start Next.js in production mode
- `npm run lint` — Run Next.js ESLint

## Environment Variables
The application uses both client- and server-side environment variables.

Public (exposed to browser via `NEXT_PUBLIC_*`):
- `NEXT_PUBLIC_API_BASE_URL` — Base URL of the backend API the frontend communicates with (e.g., `http://127.0.0.1:8000`).
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Google OAuth Client ID used by the browser-side login flow.
- `NEXT_PUBLIC_REDIRECT_GOOGLE` — Frontend redirect URI used for Google OAuth callback (e.g., `http://localhost:3000/login/google`).

Server-only (used in API routes and server components):
- `AWS_REGION` — AWS region for S3 (e.g., `eu-central-1`).
- `AWS_BUCKET_NAME` — S3 bucket name for uploads.
- `AWS_ACCESS_KEY_ID` — AWS access key ID with permissions for `PutObject` on the bucket.
- `AWS_SECRET_ACCESS_KEY` — AWS secret access key.
- `NODE_ENV` — Standard Node environment (`development`, `production`, etc.).

Notes:
- Do not commit `.env.local` or production secrets. Create `.env.local` locally and configure production secrets in your hosting platform (e.g., Vercel) environment settings.
- The route `app/api/s3-presign/route.ts` requires the AWS variables to be set server-side to generate pre-signed S3 upload URLs.
- CORS configuration inside `s3-presign` currently allows `https://quota-frontend-vert.vercel.app` and, in development, `http://localhost:3000`. Update as needed for your deployed frontend domain(s).

### Example `.env.local` (do not use real secrets)
```dotenv
# Public
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
NEXT_PUBLIC_REDIRECT_GOOGLE=http://localhost:3000/login/google

# Server only
NODE_ENV=development
AWS_REGION=eu-central-1
AWS_BUCKET_NAME=your-bucket
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key
```

## Project Structure
High-level directories in the repo root:
```
app/                 # Next.js App Router pages and API routes
  api/
    s3-presign/      # Serverless route to issue S3 pre-signed URLs
  login/             # Login pages, incl. Google callback
  profile/           # Profile page/client component(s)
  write/[slug]/      # Editor page for writing by slug
components/          # Reusable UI components (auth, editor, dashboard, etc.)
context/             # React context providers (if any)
hooks/               # Custom React hooks (if any)
lib/                 # Utilities (e.g., axios client)
public/              # Static assets
styles/              # Global styles (Tailwind, SCSS)
utils/               # Helper utilities
next.config.ts       # Next.js configuration
postcss.config.mjs   # PostCSS/Tailwind pipeline
tsconfig.json        # TypeScript configuration
package.json         # Scripts and dependencies
```

Notable files:
- `lib/axiosClient.ts` — Axios instance with refresh-token retry logic.
- `components/auth/GoogleLoginButton.tsx` — Initiates Google OAuth login.
- `app/api/s3-presign/route.ts` — Issues S3 pre-signed URLs with basic CORS settings.


## Development Notes
- Tailwind CSS v4 is configured (see `postcss.config.mjs` and styles under `styles/` or global CSS in `app/globals.css`).
- The app uses the Next.js App Router (`app/` directory). Pages are colocated with route segments.
- The API base URL is read from `NEXT_PUBLIC_API_BASE_URL` via `lib/axiosClient.ts` and used with credentials included.
- The Axios instance has an interceptor to attempt silent token refresh on 401 responses by calling `/api/auth/token/refresh/` on the backend, then retries the original request. Update to match your backend’s auth endpoints.


## Security
- WARNING: Ensure that `.env.local` and production secrets are never committed to version control. If any secrets were previously committed, rotate them immediately.
- Configure allowed origins in `app/api/s3-presign/route.ts` to match your actual frontend domain(s).

