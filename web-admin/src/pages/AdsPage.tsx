import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export function AdsPage() {
  const [page, setPage] = useState(1);

  // In a real implementation, this would fetch campaigns
  const { data, isLoading } = useQuery({
    queryKey: ['ads-campaigns', page],
    queryFn: async () => {
      // Placeholder - would call actual API
      return { data: [], total: 0, totalPages: 1 };
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Ads Campaigns</h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          Create Campaign
        </button>
      </div>

      <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Active Campaigns</h2>
        {isLoading ? (
          <p className="text-sm text-gray-600">Loading campaigns...</p>
        ) : (
          <p className="text-sm text-gray-600">No campaigns yet. Create a campaign to get started.</p>
        )}
      </div>
    </div>
  );
}

