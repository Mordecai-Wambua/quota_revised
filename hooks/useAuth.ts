import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCurrentUser, logout as apiLogout } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";

export function useAuth() {
  const queryClient = useQueryClient();
  const { user, setUser, clearUser } = useAuthStore();

  // 1. Fetch user session
  const { isLoading } = useQuery({
    queryKey: ["authUser"],
    queryFn: async () => {
      const response = await getCurrentUser();
      if (response.ok && response.data) {
        setUser(response.data);
        return response.data;
      }
      clearUser();
      return null;
    },
    // Prevent refetching if we already have the user in Zustand during this session
    enabled: true,
  });

  // 2. Handle Logout Mutation
  const logoutMutation = useMutation({
    mutationFn: apiLogout,
    onSuccess: () => {
      clearUser();
      queryClient.setQueryData(["authUser"], null);
      queryClient.clear(); // Clear all cached data (articles, etc.) on logout
    },
  });

  return {
    user,
    isLoading,
    logout: logoutMutation.mutateAsync,
    isLoggingOut: logoutMutation.isPending,
  };
}