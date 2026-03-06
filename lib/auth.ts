import { fetchWithAuth } from "./serverApi";
import { User } from "@/components/constants";

export async function getCurrentUser(): Promise<User | null> {
  const res = await fetchWithAuth("/auth/me/");

  if (!res.ok) return null;

  return res.json();
}