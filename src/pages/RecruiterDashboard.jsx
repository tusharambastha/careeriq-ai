import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Users,
  Briefcase,
  FileSpreadsheet,
  ChevronRight,
  ArrowRight,
  Check
} from 'lucide-react';

export const RecruiterDashboard = () => {
  const {
    user,
    recruiterStats,
    candidates,
    toggleCandidateForComparison,
    selectedCandidateIds,
    addToast
  } = useApp();
  const navigate = useNavigate();

  const handleCompareClick = (candId) => {
    toggleCandidateForComparison(candId);
    navigate('/candidate-search');
  };

  const handleExportPipeline = () => {
    addToast('Exporting candidate pipeline summary to CSV (Sample Action)', 'info');
  };

  const funnelStages = recruiterStats.funnelData || [];
  const maxFunnelCount = funnelStages[0]?.candidates || 1;
  const offerStageCount =
    funnelStages.find((item) => item.stage.toLowerCase().includes('offer'))?.candidates ?? 0;

  const userSubtitle = [user.title, user.company || 'Apex Scale Partners']
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Recruiter Dashboard
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Review open requisitions, hiring stages, and candidate matches.
            </p>
            {userSubtitle && (
              <p className="text-xs text-slate-500 mt-0.5 truncate">{userSubtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <Link
            to="/candidate-search"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Search Candidates</span>
          </Link>

          <button
            type="button"
            onClick={handleExportPipeline}
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
            <span>Export Pipeline</span>
          </button>
        </div>
      </section>

      {/* 2. Hiring Overview */}
      <section
        aria-label="Hiring Overview"
        className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">Active Job Postings</span>
            <span className="text-2xl font-bold text-slate-900 mt-0.5 block">
              {recruiterStats.activeJobs}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              {recruiterStats.recentRequisitions.length} featured requisitions
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">Total Applicants</span>
            <span className="text-2xl font-bold text-slate-900 mt-0.5 block">
              {recruiterStats.totalApplicants}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              Avg time to hire: {recruiterStats.avgTimeToHireDays} days
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">Interviews This Week</span>
            <span className="text-2xl font-bold text-blue-700 mt-0.5 block">
              {recruiterStats.interviewsScheduledThisWeek}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              Scheduled candidate loops
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">Offer Stage</span>
            <span className="text-2xl font-bold text-slate-900 mt-0.5 block">
              {offerStageCount}
            </span>
            <span className="text-[11px] text-emerald-700 font-medium mt-0.5 block">
              {recruiterStats.offerAcceptanceRate}% offer acceptance
            </span>
          </div>
        </div>
      </section>

      {/* Main Grid: Active Jobs & Hiring Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* 3. Active Jobs / Requisitions */}
        <section
          aria-label="Active Job Requisitions"
          className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Active Jobs</h2>
              <p className="text-xs text-slate-500">
                Open engineering requisitions and match counts
              </p>
            </div>
            <Link
              to="/jobs"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 shrink-0"
            >
              <span>Manage Jobs</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-5">Job Title</th>
                  <th className="py-3 px-4">Applicants</th>
                  <th className="py-3 px-4">Matches (90%+)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {recruiterStats.recentRequisitions.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">{req.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {req.department} · Open {req.daysOpen} days
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800 whitespace-nowrap">
                      {req.applicants}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {req.matched} matched
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                          req.status === 'Urgent'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <Link
                        to="/candidate-search"
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                      >
                        View Candidates
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked List */}
          <div className="md:hidden divide-y divide-slate-200">
            {recruiterStats.recentRequisitions.map((req) => (
              <div key={req.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{req.title}</h3>
                    <p className="text-xs text-slate-500">
                      {req.department} · Open {req.daysOpen} days
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-medium px-2 py-0.5 rounded-full border shrink-0 ${
                      req.status === 'Urgent'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-600">
                    <strong className="text-slate-900">{req.applicants}</strong> applicants ·{' '}
                    <strong className="text-blue-700">{req.matched}</strong> matched
                  </span>
                  <Link
                    to="/candidate-search"
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Hiring Pipeline Overview */}
        <section
          aria-label="Hiring Pipeline"
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
        >
          <div className="pb-3 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Hiring Pipeline</h2>
            <p className="text-xs text-slate-500">
              Candidate volume across recruitment stages
            </p>
          </div>

          <div className="space-y-3">
            {funnelStages.map((stageItem) => {
              const widthPct = Math.max(
                4,
                Math.round((stageItem.candidates / maxFunnelCount) * 100)
              );
              return (
                <div key={stageItem.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{stageItem.stage}</span>
                    <span className="font-semibold text-slate-900">{stageItem.candidates}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 5. Candidate Pipeline Shortlist (from existing candidates data) */}
      <section
        aria-label="Candidates in Pipeline"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Candidates in Pipeline
            </h2>
            <p className="text-xs text-slate-500">
              Select candidates to compare side by side in the Talent Directory
            </p>
          </div>
          <Link
            to="/candidate-search"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 shrink-0"
          >
            <span>Compare Selected ({selectedCandidateIds.length})</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-200">
          {candidates.slice(0, 4).map((cand) => {
            const isSelected = selectedCandidateIds.includes(cand.id);
            return (
              <div
                key={cand.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={cand.avatar}
                    alt={cand.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-slate-900">{cand.name}</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                        {cand.matchScore}% Match
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 truncate">
                      {cand.title} · {cand.currentCompany}
                    </p>
                    <p className="text-[11px] text-slate-500">{cand.status}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCompareClick(cand.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                      isSelected
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    <span>{isSelected ? 'Selected · Compare' : 'Compare Candidate'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Quick Actions */}
      <section
        aria-label="Quick Actions"
        className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Quick Actions</h2>
          <p className="text-xs text-slate-500">
            Jump directly to candidate search, job listings, or pipeline export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/candidate-search"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Search Candidates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            to="/jobs"
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <Briefcase className="w-3.5 h-3.5 text-slate-500" />
            <span>Manage Jobs</span>
          </Link>

          <button
            type="button"
            onClick={handleExportPipeline}
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
            <span>Export Pipeline</span>
          </button>
        </div>
      </section>
    </div>
  );
};
