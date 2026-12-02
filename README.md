# Quota — Publishing Platform (Frontend)

A modern, full-stack publishing web application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tiptap v3** — featuring custom structured editor nodes, HttpOnly cookie authentication, Google OAuth, and server-side **Google Cloud Storage** image uploads.

> **Companion Backend:** [`quota_fastapi`](https://github.com/Mordecai-Wambua/quota_fastapi) (Async FastAPI, SQLAlchemy 2.0, PostgreSQL)

---

## System Architecture

```mermaid
flowchart LR
    Browser["Browser (React 19 + Tiptap v3)"] --> Next["Next.js 16 App Router"]
    Next --> MW["Route Guard / Auth Flow\n(/profile, /write)"]
    Next --> UploadAPI["Server Route\nPOST /api/upload"]
    UploadAPI --> GCS[("Google Cloud Storage\nPublic CDN URLs")]
    Browser --> TQ["TanStack Query v5 + Zustand\n(Server Cache + UI State)"]
    TQ -->|Axios + HttpOnly Cookies| FastAPI["Quota FastAPI Backend"]
    Browser --> GOAuth["Google OAuth 2.0"]
    GOAuth --> FastAPI
```

---

## Architecture & Tech Design Decisions

1. **Split State Strategy: TanStack Query v5 + Zustand**
   - Server-owned data (articles, feeds, saved reading list, profile, active sessions) is managed by **TanStack Query v5** for caching, background revalidation, and optimistic mutations.
   - Lightweight client-only UI state lives in **Zustand**, avoiding React Context re-render cascades and Redux boilerplate.

2. **Custom Structured Tiptap v3 Editor Extensions**
   - Rather than treating an article as a single unstructured HTML blob, the editor defines dedicated custom ProseMirror/Tiptap nodes (`title-node`, `description-node`, `image-upload-node`, `horizontal-rule-node`) under `components/tiptap-node/`, enforcing consistent document structure and clean SEO metadata extraction.

3. **Server-Side GCS Uploads via Next.js Route Handler (`app/api/upload/route.ts`)**
   - Image uploads from the editor and featured-image uploader post `FormData` to a server-only Next.js API route that authenticates with GCP service account credentials (`GCP_CLIENT_EMAIL`, `GCP_PRIVATE_KEY`) and writes directly to **Google Cloud Storage** with long-lived `Cache-Control: public, max-age=31536000` headers.
   - Keeps cloud storage credentials strictly off the client bundle while serving optimized images via `next/image` (`storage.googleapis.com` remote pattern).

4. **SEO-First App Router Structure**
   - Implements dynamic slug routes (`app/articles/[slug]/page.tsx`), `app/sitemap.ts`, `app/robots.ts`, dedicated error/not-found boundaries (`app/error.tsx`, `app/not-found.tsx`), and skeleton loaders (`components/skeletons/`) for fast perceived performance.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript 5
- **Editor:** Tiptap v3 (custom node extensions + toolbar primitives)
- **State & Data:** TanStack React Query v5, Zustand v5, Axios
- **UI & Styling:** Tailwind CSS v4, Radix UI primitives, Framer Motion, `next-themes`, Lucide Icons
- **Auth & Storage:** `@react-oauth/google`, HttpOnly cookies, `@google-cloud/storage`

---

## Project Structure

```text
quota_revised/
├── app/
│   ├── api/upload/route.ts   # Server-side Google Cloud Storage image upload route
│   ├── articles/             # Article feed & dynamic [slug] reader pages
│   ├── write/                # Tiptap article composer & [slug] editor
│   ├── profile/              # Profile, security sessions, connected accounts, settings
│   ├── login/ & register/    # Auth flows + Google OAuth
│   ├── sitemap.ts & robots.ts
│   └── middleware.ts
├── components/
│   ├── tiptap-node/          # Custom Title, Description, Image Upload & HR nodes
│   ├── tiptap-extension/     # Custom Tiptap extensions
│   ├── articles/             # ArticleViewer, ArticlePage, SaveButton
│   ├── auth/                 # Login, Register, GoogleLoginButton, ProtectedRoute
│   ├── profile/              # SecuritySettings, ConnectedAccounts, DeleteAccount
│   └── providers/            # TanStack Query provider
├── hooks/ · lib/ · store/ · utils/
├── next.config.ts
└── package.json
```

---

## Local Setup

### Prerequisites
- Node.js 20+
- Running instance of [`quota_fastapi`](https://github.com/Mordecai-Wambua/quota_fastapi)

### 1. Clone & Install
```bash
git clone https://github.com/Mordecai-Wambua/quota_revised.git
cd quota_revised
npm install
```

### 2. Configure `.env.local`
```env
# Backend API
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Google OAuth
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
NEXT_PUBLIC_REDIRECT_GOOGLE=http://localhost:3000/google

# Google Cloud Storage (Server-only)
GCP_PROJECT_ID=your-project-id
GCS_BUCKET_NAME=your-bucket-name
GCP_CLIENT_EMAIL=your-service-account-email
GCP_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### 3. Run Development Server
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.
