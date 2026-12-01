import React from 'react';
import { useApp } from '../context/AppContext';
import { Info, X } from 'lucide-react';

export const SampleDataBanner = () => {
  const { currentRole, switchRole, showDemoBanner, setShowDemoBanner } = useApp();

  if (!showDemoBanner) return null;

  return (
    <aside
      aria-label="Sample Data Notice"
      className="bg-slate-50 text-slate-700 text-xs py-1.5 px-4 border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <p className="truncate">
            <span className="font-semibold text-slate-900">Sample Data</span>
            <span className="hidden sm:inline text-slate-600">
              {' '}— Demonstration preview only. No real backend or database connected.
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="banner-role-select" className="text-slate-500 hidden sm:inline">
            Role:
          </label>
          <select
            id="banner-role-select"
            value={currentRole}
            onChange={(e) => switchRole(e.target.value)}
            aria-label="Switch demo role"
            className="text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded px-2 py-0.5 hover:border-slate-300 focus:border-blue-600 cursor-pointer"
          >
            <option value="candidate">Candidate</option>
            <option value="recruiter">Recruiter</option>
            <option value="admin">Admin</option>
          </select>

          <button
            type="button"
            onClick={() => setShowDemoBanner(false)}
            className="text-slate-500 hover:text-slate-900 p-1 rounded hover:bg-slate-200/70 transition-colors"
            title="Dismiss notice"
            aria-label="Dismiss sample data notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
