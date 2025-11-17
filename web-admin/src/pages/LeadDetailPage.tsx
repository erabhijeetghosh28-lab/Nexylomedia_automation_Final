import { useParams, useNavigate } from 'react-router-dom';
import { useLead } from '../hooks/useLeads';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useState } from 'react';

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: lead, isLoading, error } = useLead(id || '');
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  const assignMutation = useMutation({
    mutationFn: async (clientId: string) => {
      const res = await api.post(`/api/leads/${id}/assign`, { client_id: clientId });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lead', id] });
      setAssignModalOpen(false);
    },
  });

  if (isLoading) {
    return (
      <div className="p-8 text-center text-gray-600">Loading lead details...</div>
    );
  }

  if (error || !lead) {
    return (
      <div className="p-8 text-center text-red-600">Error loading lead or lead not found</div>
    );
  }

  const leadData = lead as any;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/leads')}
            className="text-gray-600 hover:text-gray-900"
          >
            ← Back to Leads
          </button>
          <h1 className="text-2xl font-semibold text-gray-900">{leadData.name}</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setAssignModalOpen(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Assign to Client
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Basic Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm font-medium text-gray-600">Name</dt>
                <dd className="text-sm text-gray-900 mt-1">{leadData.name}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-600">Phone</dt>
                <dd className="text-sm text-gray-900 mt-1">{leadData.phone}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-600">Email</dt>
                <dd className="text-sm text-gray-900 mt-1">{leadData.email || '-'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-600">City</dt>
                <dd className="text-sm text-gray-900 mt-1">{leadData.city || '-'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-600">Property Type</dt>
                <dd className="text-sm text-gray-900 mt-1">{leadData.property_type || '-'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-600">Budget</dt>
                <dd className="text-sm text-gray-900 mt-1">
                  {leadData.budget ? `₹${(leadData.budget / 100000).toFixed(1)}L` : '-'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-600">Stage</dt>
                <dd className="text-sm mt-1">
                  <span
                    className={`px-2 py-1 rounded ${
                      leadData.stage === 'Won'
                        ? 'bg-green-100 text-green-800'
                        : leadData.stage === 'Lost'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {leadData.stage || 'Discovery'}
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          {/* Verification Status */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Verification</h2>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Phone Verified</span>
                {leadData.phone_verified ? (
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">Verified</span>
                ) : (
                  <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">Not Verified</span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">WhatsApp Verified</span>
                {leadData.wa_verified ? (
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">Verified</span>
                ) : (
                  <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">Not Verified</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Middle Column - AI & Scoring */}
        <div className="lg:col-span-1 space-y-6">
          {/* AI Summary */}
          {leadData.ai_summary && (
            <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">AI Summary</h2>
              <p className="text-sm text-gray-700">{leadData.ai_summary}</p>
            </div>
          )}

          {/* Pain Points */}
          {leadData.ai_pain_points && (
            <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Pain Points</h2>
              <ul className="list-disc list-inside space-y-2">
                {JSON.parse(leadData.ai_pain_points || '[]').map((point: string, idx: number) => (
                  <li key={idx} className="text-sm text-gray-700">{point}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          {leadData.ai_recommendations && (
            <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Recommendations</h2>
              <ul className="list-disc list-inside space-y-2">
                {JSON.parse(leadData.ai_recommendations || '[]').map((rec: string, idx: number) => (
                  <li key={idx} className="text-sm text-gray-700">{rec}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Scoring Breakdown */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Scoring</h2>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Overall Score</span>
                  <span className="font-semibold text-gray-900">{leadData.score || 0}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      (leadData.score || 0) >= 80
                        ? 'bg-green-600'
                        : (leadData.score || 0) >= 60
                        ? 'bg-yellow-600'
                        : 'bg-gray-400'
                    }`}
                    style={{ width: `${leadData.score || 0}%` }}
                  />
                </div>
              </div>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-600">Budget Score</span>
                  <span className="text-gray-900">{leadData.budget_score || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Opportunity Score</span>
                  <span className="text-gray-900">{leadData.opportunity_score || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Digital Maturity</span>
                  <span className="text-gray-900">{leadData.digital_maturity_score || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Requirement Quality</span>
                  <span className="text-gray-900">{leadData.requirement_quality || 0}</span>
                </div>
              </div>
              <div className="pt-2 border-t">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-600">Fit</span>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      leadData.fit === 'High'
                        ? 'bg-green-100 text-green-800'
                        : leadData.fit === 'Medium'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {leadData.fit || 'Low'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Activity & Notes */}
        <div className="lg:col-span-1 space-y-6">
          {/* Activity Timeline */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Activity Timeline</h2>
            <div className="space-y-4">
              {leadData.activity && leadData.activity.length > 0 ? (
                leadData.activity.map((activity: any, idx: number) => (
                  <div key={idx} className="flex gap-3">
                    <div className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 capitalize">{activity.action}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(activity.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-600">No activity yet</p>
              )}
            </div>
          </div>

          {/* Internal Notes */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Internal Notes</h2>
            <textarea
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-200"
              rows={6}
              defaultValue={leadData.internal_notes || ''}
              placeholder="Add internal notes..."
            />
            <button className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm">
              Save Notes
            </button>
          </div>
        </div>
      </div>

      {/* Assign Modal (simplified) */}
      {assignModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Assign Lead to Client</h3>
            <p className="text-sm text-gray-600 mb-4">Assign modal functionality to be implemented</p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setAssignModalOpen(false)}
                className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

