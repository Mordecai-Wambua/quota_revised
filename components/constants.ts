import { JSONContent } from "@tiptap/core";

// Users
export interface UserStats {
  followers: number;
  following: number;
  total_views: number;
  article_count: number;
}

export interface User {
  id: number;
  email: string;
  has_password?: boolean;
  first_name?: string;
  last_name?: string;
  bio?: string;
  image?: string;
  date_joined?: string; // Keep for backward compatibility if needed, but backend sends created_at
  created_at?: string;
  location?: string;
  website?: string;
  stats?: UserStats;
}

export interface SocialAccount {
  id: number;
  provider: string;
  uid: string;
  last_login: string;
  date_joined: string;
}

export interface Session {
  id: string;
  device: string;
  browser: string;
  ip: string;
  lastActive: string;
  isCurrent: boolean;
}


export interface GoogleLoginResponse {
  access: string;
  refresh: string;
  access_expiration: string;
  refresh_expiration: string;
  user: User;
}

export type SocialAccountsResponse = SocialAccount[];

// Login
export interface LoginPayload {
  email: string;
  password: string;
}

// export interface LoginResponse {
//   refresh: string;
//   access: string;
//   access_expiration: string;
//   refresh_expiration: string;
//   user: User
// }
export interface LoginResponse {
  access_token: string,
  refresh_token: string,
  token_type: string
  user: User
}

// Register
export interface RegisterResponse {
  user: {
    email: string;
    first_name: string;
    last_name: string;
  }
  message: string;
}

export interface RegisterFormData {
  email: string;
  password1: string;
  password2: string;
}

export interface FormField {
  id: keyof RegisterFormData;
  label: string;
  type: string;
  placeholder: string;
  autoFocus?: boolean;
}

// Verify Email
export interface VerifyPayload {
  key: string;
}



// Google
export interface GooglePayload {
  code: string;
}

export interface ArticleDetail extends ArticleList {
  content: string; // HTML string or JSON
}


export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ArticleList {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: string;
  featured: boolean;
  createdAt: string; // Mapped from created_at
  readTime: string;  // Placeholder or calculated
  author: {
    name: string;
    image: string | null;
  };
  isSaved?: boolean;
}

export interface ArticlePayload {
  title: string;
  description: string;
  category: string;
  featured: boolean;
  content: JSONContent;
}


export const categories = [
  "General",
  "Technology",
  "Lifestyle",
  "Education",
  "Health",
  "Development",
  "Productivity",
  "Design",
  "Other"
]