import { cookies } from "next/headers";

const API = process.env.NEXT_PUBLIC_API_URL!;

export async function fetchWithAuth(path: string, options: RequestInit = {}) {
  const cookieStore = await cookies();

  let access = cookieStore.get("access_token")?.value;
  const refresh = cookieStore.get("refresh_token")?.value;

  const makeRequest = async (token?: string) => {
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Cookie"] = `access_token=${token}`;
    }

    return fetch(`${API}${path}`, {
      ...options,
      headers,
      cache: "no-store",
    });
  };

  // helper to refresh access token
  const refreshAccessToken = async () => {
    if (!refresh) return null;

    const refreshRes = await fetch(`${API}/auth/refresh/`, {
      method: "POST",
      headers: {
        Cookie: `refresh_token=${refresh}`,
      },
      cache: "no-store",
    });

    if (!refreshRes.ok) return null;

    const setCookies = refreshRes.headers.getSetCookie();

    let newAccess: string | null = null;

    for (const cookie of setCookies) {
      if (cookie.startsWith("access_token=")) {
        newAccess = cookie.split(";")[0].split("=")[1];
      }
    }

    return newAccess;
  };

  // CASE 1 — no access token but refresh exists
  if (!access && refresh) {
    const newAccess = await refreshAccessToken();
    if (!newAccess) return new Response(null, { status: 401 });

    access = newAccess;
  }

  // first request
  let res = await makeRequest(access);

  // CASE 2 — access expired
  if (res.status === 401 && refresh) {
    const newAccess = await refreshAccessToken();

    if (!newAccess) return res;

    res = await makeRequest(newAccess);
  }

  return res;
}