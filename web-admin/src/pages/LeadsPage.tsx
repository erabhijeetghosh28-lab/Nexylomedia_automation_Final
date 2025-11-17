import { useState } from 'react';
import { useLeads, type Lead } from '../hooks/useLeads';
import { Link } from 'react-router-dom';

export function LeadsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [stageFilter, setStageFilter] = useState('');

  const { data, isLoading, error } = useLeads({
    page,
    limit: 25,
    search: search || undefined,
    city: cityFilter || undefined,
    stage: stageFilter || undefined,
  });

  const leads = (data?.data as Lead[]) || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Leads</h1>
      </div>

      {/* Filters */}
      <div className="bg-white shadow-sm rounded-2xl p-4 border border-gray-100 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <input
              type="text"
              placeholder="Name or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">All Cities</option>
              <option value="Noida">Noida</option>
              <option value="Delhi">Delhi</option>
              <option value="Gurgaon">Gurgaon</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stage</label>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">All Stages</option>
              <option value="Discovery">Discovery</option>
              <option value="Verified">Verified</option>
              <option value="Assigned">Assigned</option>
              <option value="Won">Won</option>
              <option value="Lost">Lost</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white shadow-sm rounded-2xl border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-600">Loading leads...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">Error loading leads</div>
        ) : leads.length === 0 ? (
          <div className="p-8 text-center text-gray-600">No leads found</div>
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">City</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Budget</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Score</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Stage</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{lead.id.substring(0, 8)}...</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{lead.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{lead.phone}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{lead.city || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {lead.budget ? `₹${(lead.budget / 100000).toFixed(1)}L` : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-2 py-1 rounded ${
                          (lead.score || 0) >= 80
                            ? 'bg-green-100 text-green-800'
                            : (lead.score || 0) >= 60
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {lead.score || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{lead.stage || 'Discovery'}</td>
                    <td className="px-6 py-4 text-sm">
                      <Link
                        to={`/admin/leads/${lead.id}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {((page - 1) * 25) + 1} to {Math.min(page * 25, total)} of {total} leads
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

