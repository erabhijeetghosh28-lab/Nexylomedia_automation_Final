import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Link } from 'react-router-dom';

export function LandingPagesPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ['landing-pages', page],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '25');
      const res = await api.get(`/api/landing-pages?${params.toString()}`);
      return res.data;
    },
  });

  const pages = (data?.data || []) as any[];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Landing Pages</h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          Create Landing Page
        </button>
      </div>

      {/* Table */}
      <div className="bg-white shadow-sm rounded-2xl border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-600">Loading landing pages...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">Error loading landing pages</div>
        ) : pages.length === 0 ? (
          <div className="p-8 text-center text-gray-600">No landing pages found</div>
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Slug</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">City</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Min Budget</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Published</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Leads</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {pages.map((page) => (
                  <tr key={page.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{page.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 font-mono">{page.seo_slug}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{page.city || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {page.min_budget ? `₹${(page.min_budget / 100000).toFixed(1)}L` : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {page.published ? (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded">Published</span>
                      ) : (
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded">Draft</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{page.leads_count || 0}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex gap-2">
                        <button className="text-blue-600 hover:text-blue-800">Edit</button>
                        {page.published && (
                          <a
                            href={page.url || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-green-600 hover:text-green-800"
                          >
                            Preview
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {((page - 1) * 25) + 1} to {Math.min(page * 25, total)} of {total} pages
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

