import {
  LoginPayload,
  LoginResponse,
  RegisterFormData,
  RegisterResponse,
  ArticlePayload,
  GooglePayload,
  User, ArticleDetail, ArticleList, Session
} from "@/components/constants";

if (!process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not set! Make sure to set it at build time.");
}
export const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getAuthHeaders = (): Record<string, string> => {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("accessToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) return null;

  try {
    const response = await fetch(`${API_URL}/auth/refresh/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) {
      throw new Error("Refresh failed");
    }

    const data = await response.json();
    localStorage.setItem("accessToken", data.access_token);
    localStorage.setItem("refreshToken", data.refresh_token);
    return data.access_token;
  } catch (error) {
    // Clear tokens on failure
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    return null;
  }
}

interface CustomRequestInit extends RequestInit {
  disableAutoRefresh?: boolean;
}

// --- QUEUE LOGIC FOR TOKEN REFRESH ---
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};
// -------------------------------------

// Helper for API requests
async function apiRequest<T>(endpoint: string, options: CustomRequestInit = {}): Promise<T> {
  const headers = {
    "Content-Type": "application/json",
    ...getAuthHeaders(),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401 && !options.disableAutoRefresh) {
      if (typeof window !== "undefined") {

        // 1. If already refreshing, queue the request
        if (isRefreshing) {
          return new Promise((resolve) => {
            subscribeTokenRefresh((token: string) => {
              // Retry the request with the newly fetched token
              resolve(
                apiRequest<T>(endpoint, {
                  ...options,
                  headers: {
                    ...options.headers,
                    Authorization: `Bearer ${token}`,
                  },
                })
              );
            });
          });
        }

        // 2. Lock the queue and start refreshing
        isRefreshing = true;
        const newToken = await refreshAccessToken();
        isRefreshing = false;

        // 3. Resolve or reject the queue
        if (newToken) {
          onRefreshed(newToken);
          return apiRequest<T>(endpoint, options); // Retry this initial request
        } else {
          refreshSubscribers = []; // Clear queue on failure so they don't hang
        }
      }
    }

    let errorMessage = "API Request Failed";
    try {
      const text = await response.text();
      console.log(text);
      try {
        const errorData = JSON.parse(text);
        errorMessage = errorData.detail || errorData.message || errorMessage;
      } catch {
        // If not JSON, use the text response (truncated if too long to avoid cluttering logs)
        errorMessage = text.slice(0, 300) || errorMessage;
      }
    } catch {
      // Failed to read text, keep default error
    }

    console.error(`API Error (${response.status}):`, errorMessage);
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

// Helper to transform API data to our consistent UI schema
export function mapToUISession(apiSession: any): Session {
  return {
    id: apiSession.id,
    device: apiSession.device,
    browser: apiSession.browser,
    ip: apiSession.ip,
    lastActive: apiSession.last_active || apiSession.lastActive || new Date().toISOString(),
    isCurrent: apiSession.is_current ?? apiSession.isCurrent ?? false,
  };
}

export function mapToUIArticle(apiArticle: any): ArticleList {
  return {
    id: apiArticle.id,
    slug: apiArticle.slug,
    title: apiArticle.title,
    description: apiArticle.description,
    category: apiArticle.category, // Handle nested category object
    featured: apiArticle.featured || false,
    createdAt: apiArticle.created_at || new Date().toISOString(), // Match snake_case from backend
    readTime: apiArticle.read_time || "5 min",
    isSaved: apiArticle.is_saved || false,
    author: {
      name: `${apiArticle.author?.first_name} ${apiArticle.author?.last_name}` || "Unknown",
      image: apiArticle.author?.image || null
    }
  };
}

export function mapToUIArticleDetail(apiArticle: any): ArticleDetail {
  const base = mapToUIArticle(apiArticle);
  return {
    ...base,
    content: apiArticle.content || "",
  };
}


// --- AUTH ENDPOINTS ---

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const formData = new URLSearchParams();
  formData.append("username", payload.email);
  formData.append("password", payload.password);

  const data = await apiRequest<LoginResponse>("/auth/login/", {
    method: "POST",
    body: formData.toString(),
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  if (typeof window !== 'undefined') {
    localStorage.setItem("accessToken", data.access_token);
    localStorage.setItem("refreshToken", data.refresh_token);
    localStorage.setItem("user", JSON.stringify(data.user));
  }
  return data;
}

export async function register(payload: RegisterFormData): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>("/auth/register/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function logout() {
  const refreshToken = typeof window !== 'undefined' ? localStorage.getItem("refreshToken") : null;

  await apiRequest("/auth/logout/", {
    method: "POST",
    body: JSON.stringify({ refresh_token: refreshToken })
  }).catch(console.error);

  if (typeof window !== 'undefined') {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    sessionStorage.removeItem("user");
  }
  return { message: "Logged out" };
}

export const getCurrentUser = async () => {
  try {
    const user = await apiRequest<User>("/auth/me/");
    return { ok: true, data: user, error: null };
  } catch (err: any) {
    return { ok: false, data: null, error: err.message };
  }
};

export async function updateProfile(data: Partial<User>): Promise<User> {
  return apiRequest<User>("/auth/me/", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function profile(): Promise<User> {
  return apiRequest<User>("/auth/me/");
}

export async function changePassword(current: string, newPass: string) {
  return apiRequest("/auth/password/", {
    method: "POST",
    body: JSON.stringify({ current_password: current, new_password: newPass })
  });
}

export async function deleteAccount(password?: string) {
  const body = password ? { password } : {};
  return apiRequest("/auth/me/", {
    method: "DELETE",
    body: JSON.stringify(body),
    disableAutoRefresh: true
  });
}


// --- ARTICLES ---

export async function getArticles(categoryOrUrl?: string, isNextPageUrl = false) {
  let endpoint = "/articles/";

  if (isNextPageUrl && categoryOrUrl) {
    // If it's a pagination URL, we just use the path and query string
    // to prevent appending the base API_URL twice in apiRequest
    try {
      const url = new URL(categoryOrUrl);
      // Extracts something like: "/articles/?skip=10&limit=10"
      endpoint = url.pathname.replace('/api', '') + url.search;
    } catch {
      // Fallback if it's already a relative path
      endpoint = categoryOrUrl;
    }
  } else {
    // Standard category fetch
    const params = new URLSearchParams();
    if (categoryOrUrl && categoryOrUrl !== "All") {
      params.append("category", categoryOrUrl);
    }

    const queryString = params.toString();
    if (queryString) endpoint += `?${queryString}`;
  }

  const data = await apiRequest<any>(endpoint);
  console.log(data)

  // Safely handle both paginated dicts and flat arrays
  const results = Array.isArray(data) ? data : (data.items || data.results || []);

  return {
    count: data.count || results.length,
    next: data.next || null,
    previous: data.previous || null,
    results: results.map(mapToUIArticle) // The mapping function injects isSaved
  };
}

export async function getArticle(slug: string) {
  const data = await apiRequest<any>(`/articles/${slug}/`);
  return mapToUIArticleDetail(data);
}

// Revert to client-side calling backend for consistency with "populating platform"
export async function createArticle(payload: ArticlePayload) {
  const data = await apiRequest<any>("/articles/", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return mapToUIArticleDetail(data);
}

export async function updateArticle(slug: string, payload: Partial<ArticlePayload>) {
  const data = await apiRequest<any>(`/articles/${slug}/`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
  return mapToUIArticleDetail(data);
}

export async function deleteArticle(slug: string) {
  return apiRequest(`/articles/${slug}/`, { method: "DELETE" });
}

export async function saveArticle(slug: string) {
  return apiRequest(`/articles/${slug}/save`, { method: "POST" });
}

export async function unsaveArticle(slug: string) {
  return apiRequest(`/articles/${slug}/save`, { method: "DELETE" });
}
export async function getSavedArticles() {
  const data = await apiRequest<any[]>("/me/saved/");
  return data.map(mapToUIArticle);
}

export async function ownArticles() {
  const data = await apiRequest<any[]>("/me/articles/");
  return data.map(mapToUIArticle);
}

// --- USER SPECIFIC ---

export async function userArticles(authorId: number, page = 1) {
  // We need to fetch by author ID. 
  // Backend: /users/{id}/articles
  const data = await apiRequest<any[]>(`/users/${authorId}/articles/`);

  return {
    count: data.length,
    next: null,
    previous: null,
    results: data.map(mapToUIArticle)
  };
}


// --- SESSIONS & SOCIAL ---

export async function getSessions() {
  const data = await apiRequest<any[]>("/security/sessions/");
  return data.map(mapToUISession);
}

export async function terminateSession(sessionId: string) {
  return apiRequest(`/security/sessions/${sessionId}/`, { method: "DELETE" });
}

export async function socialAccounts() {
  return apiRequest<any[]>("/security/social/");
}

export async function linkToGoogle(payload: GooglePayload) {
  return apiRequest("/security/social/google/", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function unlinkSocial(id: number) {
  return apiRequest(`/security/social/${id}/`, { method: "DELETE" });
}

export async function loginWithGoogle(payload: GooglePayload): Promise<LoginResponse> {
  const data = await apiRequest<LoginResponse>("/auth/google/", {
    method: "POST",
    body: JSON.stringify(payload)
  });

  if (typeof window !== 'undefined') {
    localStorage.setItem("accessToken", data.access_token);
    localStorage.setItem("refreshToken", data.refresh_token);
    localStorage.setItem("user", JSON.stringify(data.user));
  }
  return data;
}
