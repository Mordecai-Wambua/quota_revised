import axios, { AxiosError } from "axios";
import {
  LoginPayload,
  LoginResponse,
  RegisterFormData,
  RegisterResponse,
  ArticlePayload,
  GooglePayload,
  User, ArticleDetail, ArticleList, Session, PaginatedResponse
} from "@/components/constants";

if (!process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not set! Make sure to set it at build time.");
}
export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// 1. Create the Global Axios Instance
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // CRUCIAL: Automatically attaches HttpOnly cookies
  headers: {
    "Content-Type": "application/json",
  },
});

// --- QUEUE LOGIC FOR TOKEN REFRESH ---
let isRefreshing = false;
let refreshSubscribers: (() => void)[] = [];

const subscribeTokenRefresh = (cb: () => void) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = () => {
  refreshSubscribers.forEach((cb) => cb());
  refreshSubscribers = [];
};

// 2. Setup the Response Interceptor
api.interceptors.response.use(
  (response) => {
    // 2xx status codes trigger this. Axios already parsed the JSON.
    return response.data;
  },
  async (error: AxiosError) => {
    // Non-2xx status codes trigger this.
    const originalRequest = error.config as any;

    // Intercept 401s, but skip if we already retried, if it's the refresh endpoint itself,
    // or if the request explicitly disabled auto-refresh (like account deletion)
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      originalRequest.url !== "/auth/refresh/" &&
      !originalRequest.disableAutoRefresh
    ) {
      if (isRefreshing) {
        // Queue this request
        return new Promise((resolve) => {
          subscribeTokenRefresh(() => {
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Automatically sends the HttpOnly refresh cookie
        await api.post("/auth/refresh/");

        isRefreshing = false;
        onRefreshed();

        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed (token expired or invalid). Hard logout.
        isRefreshing = false;
        refreshSubscribers = [];

        if (typeof window !== "undefined") {
          localStorage.removeItem("user");
          sessionStorage.removeItem("user");
          // Optional: Force reload to clear state or redirect
          // window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    // Parse backend error messages properly
    let errorMessage = "API Request Failed";
    if (error.response?.data && typeof error.response.data === "object") {
      const data = error.response.data as any;
      errorMessage = data.detail || data.message || errorMessage;
    } else if (error.message) {
      errorMessage = error.message;
    }

    // console.error(`API Error (${error.response?.status}):`, errorMessage);
    // return Promise.reject(new Error(errorMessage));

    // api.ts - inside the interceptor error handler
    const customError: any = new Error(errorMessage);
    customError.status = error.response?.status; // Preserve the status code
    customError.response = error.response;       // Preserve the response object

    console.error(`API Error (${error.response?.status}):`, errorMessage);
    return Promise.reject(customError);
  }
);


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
  const authorName = apiArticle.author
    ? `${apiArticle.author.first_name || ""} ${apiArticle.author.last_name || ""}`.trim() || "Unknown"
    : "Unknown";

  return {
    id: apiArticle.id,
    slug: apiArticle.slug,
    title: apiArticle.title,
    description: apiArticle.description,
    category: typeof apiArticle.category === "object" ? apiArticle.category.name : apiArticle.category,
    featured: apiArticle.featured || false,
    createdAt: apiArticle.created_at || new Date().toISOString(),
    readTime: apiArticle.read_time || "5 min",
    isSaved: apiArticle.is_saved || false,
    author: {
      name: authorName,
      image: apiArticle.author?.image || null,
    },
    coverImage: apiArticle.cover_image || apiArticle.coverImage || null,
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

  return api.post("/auth/login/", formData.toString(), {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });
}

export async function register(payload: RegisterFormData): Promise<RegisterResponse> {
  return api.post<any, RegisterResponse>("/auth/register/", payload);
}

export async function logout(): Promise<{ message: string }> {
  await api.post("/auth/logout/").catch(console.error);

  if (typeof window !== "undefined") {
    localStorage.removeItem("user");
    sessionStorage.removeItem("user");
  }
  return { message: "Logged out" };
}

export const getCurrentUser = async (): Promise<{ ok: boolean; data: User | null; error: string | null }> => {
  try {
    const user = await api.get<any, User>("/auth/me/");
    return { ok: true, data: user, error: null };
  } catch (err: any) {
    return { ok: false, data: null, error: err.message };
  }
};

export async function updateProfile(data: Partial<User>): Promise<User> {
  return api.patch<any, User>("/auth/me/", data);
}

export async function changePassword(current: string, newPass: string): Promise<any> {
  return api.post("/auth/password/", { current_password: current, new_password: newPass });
}

export async function deleteAccount(password?: string): Promise<any> {
  const body = password ? { password } : {};
  // For Axios DELETE, the body goes inside a `data` config object
  return api.delete("/auth/me/", {
    data: body,
    disableAutoRefresh: true,
  } as any);
}


// --- ARTICLES ---

export async function getArticles(categoryOrUrl?: string, isNextPageUrl = false) {
  let endpoint = "/articles/";
  const apiPrefix = "/api";

  if (isNextPageUrl && categoryOrUrl) {
    // 1. Check if the URL starts with /api
    if (categoryOrUrl.startsWith(apiPrefix)) {
      // Strip the /api prefix so Axios doesn't double it
      endpoint = categoryOrUrl.substring(apiPrefix.length);
    } else {
      endpoint = categoryOrUrl;
    }
    // Also strip the origin if it's a full URL
    // try {
    //   const urlObj = new URL(endpoint, "http://dummy.com");
    //   endpoint = urlObj.pathname + urlObj.search;
    // } catch (e) { }
  } else {
    // Standard initial fetch logic
    const params = new URLSearchParams();
    if (categoryOrUrl && categoryOrUrl !== "All") {
      params.append("category", categoryOrUrl);
    }

    const queryString = params.toString();
    if (queryString) endpoint += `?${queryString}`;
  }

  const data = await api.get<any, any>(endpoint);

  const results = Array.isArray(data) ? data : (data.items || data.results || []);

  return {
    count: data.count || results.length,
    next: data.next || null,
    previous: data.previous || null,
    results: results.map(mapToUIArticle)
  };
}


export async function getArticle(slug: string): Promise<ArticleDetail> {
  const data = await api.get<any, any>(`/articles/${slug}/`);
  return mapToUIArticleDetail(data);
}

export async function createArticle(payload: ArticlePayload): Promise<ArticleDetail> {
  const data = await api.post<any, any>("/articles/", payload);
  return mapToUIArticleDetail(data);
}

export async function updateArticle(slug: string, payload: Partial<ArticlePayload>): Promise<ArticleDetail> {
  const data = await api.patch<any, any>(`/articles/${slug}/`, payload);
  return mapToUIArticleDetail(data);
}

export async function deleteArticle(slug: string): Promise<any> {
  return api.delete(`/articles/${slug}/`);
}

export async function saveArticle(slug: string): Promise<any> {
  return api.post(`/articles/${slug}/save`);
}

export async function unsaveArticle(slug: string): Promise<any> {
  return api.delete(`/articles/${slug}/save`);
}

export async function getSavedArticles(): Promise<ArticleList[]> {
  const data = await api.get<any, any[]>("/me/saved/");
  return data.map(mapToUIArticle);
}

export async function ownArticles(): Promise<ArticleList[]> {
  const data = await api.get<any, any[]>("/me/articles/");
  return data.map(mapToUIArticle);
}


// --- USER SPECIFIC ---

export async function userArticles(authorId: number): Promise<PaginatedResponse<ArticleList>> {
  const data = await api.get<any, any[]>(`/users/${authorId}/articles/`);

  return {
    count: data.length,
    next: null,
    previous: null,
    results: data.map(mapToUIArticle)
  };
}


// --- SESSIONS & SOCIAL ---

export async function getSessions(): Promise<Session[]> {
  const data = await api.get<any, any[]>("/security/sessions/");
  return data.map(mapToUISession);
}

export async function terminateSession(sessionId: string): Promise<any> {
  return api.delete(`/security/sessions/${sessionId}/`);
}

export async function socialAccounts(): Promise<any[]> {
  return api.get<any, any[]>("/security/social/");
}

export async function linkToGoogle(payload: GooglePayload): Promise<any> {
  return api.post("/security/social/google/", payload);
}

export async function unlinkSocial(id: number): Promise<any> {
  return api.delete(`/security/social/${id}/`);
}

export async function loginWithGoogle(payload: GooglePayload): Promise<LoginResponse> {
  return api.post("/auth/google/", payload);
}