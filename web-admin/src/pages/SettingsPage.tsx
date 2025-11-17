import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export function SettingsPage() {
  const queryClient = useQueryClient();
  const [featureFlags, setFeatureFlags] = useState({
    FEATURE_USE_REAL_AI: false,
    FEATURE_USE_REAL_TWILIO: false,
    FEATURE_USE_REAL_WA: false,
    FEATURE_USE_REAL_ADS: false,
    AUTO_ASSIGN_ENABLED: false,
    FEATURE_ENFORCE_MIN_BUDGET: true,
  });

  const updateMutation = useMutation({
    mutationFn: async (flags: any) => {
      // In a real implementation, this would call an API endpoint
      // For now, we'll just show a message
      return Promise.resolve(flags);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      alert('Settings updated (Note: This requires backend API endpoint)');
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Settings</h1>

      <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Feature Flags</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-900">Use Real AI (OpenAI)</label>
              <p className="text-xs text-gray-500">Enable OpenAI for AI enrichment instead of mock</p>
            </div>
            <input
              type="checkbox"
              checked={featureFlags.FEATURE_USE_REAL_AI}
              onChange={(e) => setFeatureFlags({ ...featureFlags, FEATURE_USE_REAL_AI: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-200"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-900">Use Real Twilio (SMS/Voice)</label>
              <p className="text-xs text-gray-500">Enable Twilio for SMS and voice calls</p>
            </div>
            <input
              type="checkbox"
              checked={featureFlags.FEATURE_USE_REAL_TWILIO}
              onChange={(e) => setFeatureFlags({ ...featureFlags, FEATURE_USE_REAL_TWILIO: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-200"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-900">Use Real WhatsApp</label>
              <p className="text-xs text-gray-500">Enable WhatsApp messaging via Twilio</p>
            </div>
            <input
              type="checkbox"
              checked={featureFlags.FEATURE_USE_REAL_WA}
              onChange={(e) => setFeatureFlags({ ...featureFlags, FEATURE_USE_REAL_WA: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-200"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-900">Use Real Ads Providers</label>
              <p className="text-xs text-gray-500">Enable Google Ads and Meta Ads integration</p>
            </div>
            <input
              type="checkbox"
              checked={featureFlags.FEATURE_USE_REAL_ADS}
              onChange={(e) => setFeatureFlags({ ...featureFlags, FEATURE_USE_REAL_ADS: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-200"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-900">Auto-Assign Leads</label>
              <p className="text-xs text-gray-500">Automatically assign qualified leads to clients</p>
            </div>
            <input
              type="checkbox"
              checked={featureFlags.AUTO_ASSIGN_ENABLED}
              onChange={(e) => setFeatureFlags({ ...featureFlags, AUTO_ASSIGN_ENABLED: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-200"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-900">Enforce Minimum Budget</label>
              <p className="text-xs text-gray-500">Require minimum budget on landing page forms</p>
            </div>
            <input
              type="checkbox"
              checked={featureFlags.FEATURE_ENFORCE_MIN_BUDGET}
              onChange={(e) => setFeatureFlags({ ...featureFlags, FEATURE_ENFORCE_MIN_BUDGET: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-200"
            />
          </div>
        </div>
        <button
          onClick={() => updateMutation.mutate(featureFlags)}
          className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Save Settings
        </button>
      </div>

      <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">System Information</h2>
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt className="text-sm text-gray-600">Environment</dt>
            <dd className="text-sm text-gray-900">{import.meta.env.MODE || 'development'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-sm text-gray-600">API URL</dt>
            <dd className="text-sm text-gray-900">{import.meta.env.VITE_API_URL || 'Not configured'}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

