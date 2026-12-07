import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Eye, X } from 'lucide-react';

export const SampleDataBanner = () => {
  const { currentRole, switchRole, showDemoBanner, setShowDemoBanner, isAuthenticated, canUseLiveApi } = useApp();

  if (!showDemoBanner) return null;

  const isLive = isAuthenticated || canUseLiveApi;

  return (
    <aside
      aria-label="Workspace Status Notice"
      className={`text-xs py-1.5 px-4 border-b transition-colors ${
        isLive
          ? 'bg-emerald-50 text-emerald-900 border-emerald-200/80 dark:bg-emerald-950/35 dark:text-emerald-200 dark:border-emerald-500/20'
          : 'bg-indigo-50/80 text-slate-700 border-indigo-100 dark:bg-indigo-950/40 dark:text-slate-300 dark:border-slate-800/80'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {isLive ? (
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <Eye className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          )}
          <p className="truncate">
            <span className="font-semibold text-slate-900 dark:text-white">
              {isAuthenticated ? 'Live Account Workspace' : canUseLiveApi ? 'Instant Candidate Workspace' : 'Demo Preview Mode'}
            </span>
            <span className="hidden sm:inline text-slate-600 dark:text-slate-400">
              {isAuthenticated
                ? ' — Core modules persist to PostgreSQL; Application Tracker, Recruiter & Admin views showcase sample data.'
                : canUseLiveApi
                  ? ' — Candidate AI Resume Analysis, Job Matching, Roadmap & Interview Prep work directly with zero login required.'
                  : ' — Browsing sample workspace data in Recruiter/Admin preview.'}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <span className="text-[11px] font-semibold capitalize text-emerald-700 dark:text-emerald-300 bg-white/80 dark:bg-[#090D18] border border-emerald-200 dark:border-emerald-500/30 rounded-lg px-2.5 py-0.5">
              {currentRole} (Signed In)
            </span>
          ) : (
            <>
              <label htmlFor="banner-role-select" className="text-slate-500 dark:text-slate-400 hidden sm:inline">
                View:
              </label>
              <select
                id="banner-role-select"
                value={currentRole}
                onChange={(e) => switchRole(e.target.value)}
                aria-label="Switch workspace view"
                className="text-xs font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-[#090D18] border border-slate-200 dark:border-slate-700/80 rounded-lg px-2 py-0.5 hover:border-slate-300 dark:hover:border-slate-600 focus:border-indigo-500 cursor-pointer"
              >
                <option value="candidate">Candidate (No Login)</option>
                <option value="recruiter">Recruiter Preview</option>
                <option value="admin">Admin Preview</option>
              </select>
            </>
          )}

          <button
            type="button"
            onClick={() => setShowDemoBanner(false)}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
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
