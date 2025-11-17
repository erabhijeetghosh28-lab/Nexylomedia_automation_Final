import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export function useMetrics() {
  return useQuery({
    queryKey: ['metrics', 'overview'],
    queryFn: async () => {
      const res = await api.get('/api/metrics/overview');
      return res.data.data;
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

