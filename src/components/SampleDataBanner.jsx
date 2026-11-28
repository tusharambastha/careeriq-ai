import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Sparkles, Users, ShieldAlert, X, Grid } from 'lucide-react';

export const SampleDataBanner = () => {
  const { currentRole, switchRole, showDemoBanner, setShowDemoBanner } = useApp();

  if (!showDemoBanner) return null;

  return (
    <aside aria-label="Demo Environment Banner" className="bg-slate-900 text-slate-200 text-xs py-2 px-3 sm:px-4 border-b border-slate-800 transition-all z-50">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <span className="inline-flex items-center gap-1 bg-indigo-500/20 text-indigo-300 font-medium px-2 py-0.5 rounded border border-indigo-500/30">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            Sample Environment
          </span>
          <span className="text-slate-300 hidden md:inline">
            Interactive SaaS preview running on demonstration data. No real backend or database connected.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/portal"
            className="inline-flex items-center gap-1 bg-indigo-600/90 hover:bg-indigo-600 text-white font-medium px-2 py-0.5 rounded text-[11px] transition-colors shadow-xs"
            title="All 11 Working Links Hub"
          >
            <Grid className="w-3 h-3" />
            <span>All 11 Links</span>
          </Link>

          <span className="text-slate-400 hidden lg:inline">Switch Role:</span>
          <div className="inline-flex rounded-md p-0.5 bg-slate-800 border border-slate-700">
            <button
              onClick={() => switchRole('candidate')}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                currentRole === 'candidate'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Candidate
            </button>
            <button
              onClick={() => switchRole('recruiter')}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                currentRole === 'recruiter'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Recruiter
            </button>
            <button
              onClick={() => switchRole('admin')}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                currentRole === 'admin'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Admin
            </button>
          </div>

          <button
            onClick={() => setShowDemoBanner(false)}
            className="text-slate-400 hover:text-white p-1 ml-1 rounded hover:bg-slate-800 transition-colors"
            title="Dismiss Demo Banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
