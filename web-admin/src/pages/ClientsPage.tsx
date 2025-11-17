import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export function ClientsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['clients', page, search],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '25');
      if (search) params.append('search', search);
      const res = await api.get(`/api/clients?${params.toString()}`);
      return res.data;
    },
  });

  const clients = (data?.data || []) as any[];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Clients</h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          Add Client
        </button>
      </div>

      {/* Search */}
      <div className="bg-white shadow-sm rounded-2xl p-4 border border-gray-100 mb-6">
        <input
          type="text"
          placeholder="Search clients..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
      </div>

      {/* Table */}
      <div className="bg-white shadow-sm rounded-2xl border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-600">Loading clients...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">Error loading clients</div>
        ) : clients.length === 0 ? (
          <div className="p-8 text-center text-gray-600">No clients found</div>
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Cities</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Min Budget</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Auto Assign</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {clients.map((client) => (
                  <tr key={client.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{client.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {client.contact_email || '-'}
                      {client.contact_phone && <div className="text-xs">{client.contact_phone}</div>}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {Array.isArray(client.cities) && client.cities.length > 0
                        ? client.cities.join(', ')
                        : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {client.min_budget ? `₹${(client.min_budget / 100000).toFixed(1)}L` : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {client.auto_assign_allowed ? (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded">Yes</span>
                      ) : (
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded">No</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button className="text-blue-600 hover:text-blue-800">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {((page - 1) * 25) + 1} to {Math.min(page * 25, total)} of {total} clients
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1 border rounded-md disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1 border rounded-md disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

