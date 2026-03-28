# Quota Blog Platform

A modern, high-performance blog application built with **Next.js 15 (App Router)** and **React 19**. Quota features a sophisticated rich-text editor (Tiptap), robust cookie-based authentication, and a clean, responsive UI powered by **Tailwind CSS 4**.

## ✨ Features

- **Rich Text Editor**: Powered by Tiptap with custom nodes for titles, descriptions, and media.
- **Hybrid Authentication**: Secure HttpOnly cookie-based auth with automatic token refreshing on both client and server.
- **Google OAuth**: Integrated login flow with Google.
- **Image Hosting**: Server-side image uploads directly to **Google Cloud Storage (GCS)**.
- **Dynamic Routing**: SEO-friendly article pages with automatic slug generation.
- **Dark Mode**: Fully themed UI with `next-themes` and Tailwind 4.
- **Responsive Design**: Optimized for all devices using Framer Motion for smooth transitions.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **UI Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Editor**: [Tiptap](https://tiptap.dev/)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Storage**: [Google Cloud Storage](https://cloud.google.com/storage)

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 20.x or later
- npm or pnpm

### 2. Installation
```bash
git clone https://github.com/your-username/quota-blog.git
cd quota-blog
npm install
```

### 3. Environment Setup
Create a `.env.local` file in the root directory and add the following:

```dotenv
# API Configuration
NEXT_PUBLIC_API_URL=your-backend-api-url/api

# Google OAuth
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
NEXT_PUBLIC_REDIRECT_GOOGLE=http://localhost:3000/google

# Google Cloud Storage (Server-only)
GCP_PROJECT_ID=your-project-id
GCS_BUCKET_NAME=your-bucket-name
GCP_CLIENT_EMAIL=your-service-account-email
GCP_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"

# SEO & Deployment
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Development
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to see the application.

## 📁 Project Structure

- `app/`: Next.js App Router (pages, layouts, and API routes).
- `components/`:
  - `ui/`: Reusable Radix-based components.
  - `articles/`: Article listing and detail components.
  - `write/`: Tiptap editor and publishing logic.
  - `auth/`: Login, register, and protected route wrappers.
- `context/`: `UserContext` for global auth state.
- `lib/`: API clients (Axios/Fetch), Tiptap utilities, and shared helpers.
- `hooks/`: Custom hooks for scroll handling, auth, and editor state.
- `public/`: Static assets and fonts.

## 🛡️ Security & Auth
The platform uses a double-layered security approach:
1. **Edge Middleware**: Prevents unauthenticated access to `/write` and `/profile` routes before the page even renders.
2. **Client-side Guard**: `ProtectedRoute` component handles fine-grained UI states and loading animations.
3. **Automatic Refresh**: Interceptors in `lib/api.ts` and `lib/serverApi.ts` handle `401 Unauthorized` responses by attempting a silent token refresh using the `refresh_token` cookie.

## 🤝 Contributing
1. Fork the project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

