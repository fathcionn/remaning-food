import { QueryClient } from '@tanstack/react-query';

// Sane defaults for a mobile app: keep data a little stale to avoid refetch
// storms, retry once, and don't refetch on window focus (RN has no window).
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
