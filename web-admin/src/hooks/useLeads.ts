import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  property_type?: string;
  budget?: number;
  score?: number;
  fit?: 'High' | 'Medium' | 'Low';
  stage?: string;
  phone_verified?: boolean;
  wa_verified?: boolean;
  assigned_client_id?: string;
  created_at: string;
}

export function useLeads(filters?: {
  page?: number;
  limit?: number;
  city?: string;
  stage?: string;
  scoreMin?: number;
  phoneVerified?: boolean;
  waVerified?: boolean;
  search?: string;
}) {
  return useQuery({
    queryKey: ['leads', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.city) params.append('city', filters.city);
      if (filters?.stage) params.append('stage', filters.stage);
      if (filters?.scoreMin) params.append('scoreMin', filters.scoreMin.toString());
      if (filters?.phoneVerified !== undefined) params.append('phoneVerified', filters.phoneVerified.toString());
      if (filters?.waVerified !== undefined) params.append('waVerified', filters.waVerified.toString());
      if (filters?.search) params.append('search', filters.search);

      const res = await api.get(`/api/leads?${params.toString()}`);
      return res.data;
    },
  });
}

export function useLead(id: string) {
  return useQuery({
    queryKey: ['lead', id],
    queryFn: async () => {
      const res = await api.get(`/api/leads/${id}`);
      return res.data.data;
    },
    enabled: !!id,
  });
}

