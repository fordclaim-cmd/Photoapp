"use client";

import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Settings className="h-6 w-6 text-brand-600" />
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      <div className="card p-6 space-y-6">
        <div>
          <h3 className="font-semibold mb-2">App Configuration</h3>
          <p className="text-sm text-gray-500">
            PhotoApp v1.0.0 — Job site photo documentation tool.
          </p>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Storage</h3>
          <p className="text-sm text-gray-500">
            Photos are stored in S3-compatible storage. Configure via
            environment variables.
          </p>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Authentication</h3>
          <p className="text-sm text-gray-500">
            Powered by Supabase Auth. Manage users from the Admin dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}
