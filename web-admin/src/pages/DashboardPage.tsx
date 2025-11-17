import { useMetrics } from '../hooks/useMetrics';
import { useLeads } from '../hooks/useLeads';
import { Link } from 'react-router-dom';

export function DashboardPage() {
  const { data: metrics, isLoading: metricsLoading } = useMetrics();
  const { data: recentLeadsData } = useLeads({ page: 1, limit: 10 });

  const recentLeads = (recentLeadsData?.data || []).slice(0, 10);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
          <p className="text-sm text-gray-600 mb-1">Leads Today</p>
          <p className="text-3xl font-bold text-gray-900">
            {metricsLoading ? '...' : metrics?.leadsToday || 0}
          </p>
        </div>
        <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
          <p className="text-sm text-gray-600 mb-1">Qualified Today</p>
          <p className="text-3xl font-bold text-gray-900">
            {metricsLoading ? '...' : metrics?.qualifiedToday || 0}
          </p>
        </div>
        <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
          <p className="text-sm text-gray-600 mb-1">Verified Today</p>
          <p className="text-3xl font-bold text-gray-900">
            {metricsLoading ? '...' : metrics?.verifiedToday || 0}
          </p>
        </div>
        <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
          <p className="text-sm text-gray-600 mb-1">Published Pages</p>
          <p className="text-3xl font-bold text-gray-900">
            {metricsLoading ? '...' : metrics?.publishedPages || 0}
          </p>
        </div>
      </div>
      <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Leads</h2>
          <Link to="/admin/leads" className="text-sm text-blue-600 hover:text-blue-800">
            View all
          </Link>
        </div>
        {recentLeads.length === 0 ? (
          <p className="text-sm text-gray-600">No leads yet. Leads will appear here once submitted.</p>
        ) : (
          <div className="space-y-3">
            {recentLeads.map((lead: any) => (
              <div key={lead.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{lead.name}</p>
                  <p className="text-xs text-gray-600">{lead.phone} • {lead.city || 'N/A'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {lead.budget ? `₹${(lead.budget / 100000).toFixed(1)}L` : '-'}
                  </p>
                  <p className="text-xs text-gray-600">Score: {lead.score || 0}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

