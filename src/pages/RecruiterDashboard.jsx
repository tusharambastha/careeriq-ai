import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PageHeader, ProgressBar, StatusNotice } from '../components/ui/DesignSystem';
import {
  Users,
  Briefcase,
  FileSpreadsheet,
  ChevronRight,
  ArrowRight,
  Check,
} from 'lucide-react';

export const RecruiterDashboard = () => {
  const {
    user,
    recruiterStats,
    candidates,
    toggleCandidateForComparison,
    selectedCandidateIds,
    addToast,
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
    <div className="space-y-7">
      <StatusNotice tone="warning" title="Sample Recruiter Workspace (No Database Persistence)">
        All requisition counts, funnel metrics, shortlist selections, and candidate profiles shown here use client-side mock datasets for demonstration preview only and are not saved to PostgreSQL.
      </StatusNotice>

      {/* 1. Header */}
      <PageHeader
        tinted
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Recruiter Dashboard' },
        ]}
        badge="Sample Demo · Recruiter View"
        badgeTone="amber"
        title="Recruiter Dashboard"
        subtitle="Review open engineering requisitions, hiring funnel volume, and shortlisted candidates."
        meta={
          <div className="flex items-center gap-3 mt-3 pt-3 border-t border-indigo-200/80 dark:border-indigo-500/20">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-800 shrink-0"
            />
            <div className="min-w-0 text-xs">
              <p className="font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
              {userSubtitle && <p className="text-slate-600 dark:text-slate-400 truncate">{userSubtitle}</p>}
            </div>
          </div>
        }
        actions={
          <>
            <Link
              to="/candidate-search"
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Search Candidates</span>
            </Link>

            <button
              type="button"
              onClick={handleExportPipeline}
              className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
              <span>Export Pipeline (Sample)</span>
            </button>
          </>
        }
      />

      {/* 2. Hiring Overview Metrics */}
      <section aria-label="Hiring Overview" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ciq-card p-5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Active Job Postings</span>
          <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
            {recruiterStats.activeJobs}
          </span>
          <span className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 block">
            {recruiterStats.recentRequisitions.length} featured requisitions
          </span>
        </div>

        <div className="ciq-card p-5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Total Applicants</span>
          <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
            {recruiterStats.totalApplicants}
          </span>
          <span className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 block">
            Avg time to hire: {recruiterStats.avgTimeToHireDays} days
          </span>
        </div>

        <div className="ciq-card p-5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Interviews This Week</span>
          <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1 block">
            {recruiterStats.interviewsScheduledThisWeek}
          </span>
          <span className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 block">
            Scheduled candidate loops
          </span>
        </div>

        <div className="ciq-card p-5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Offer Stage</span>
          <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
            {offerStageCount}
          </span>
          <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold mt-1 block">
            {recruiterStats.offerAcceptanceRate}% offer acceptance
          </span>
        </div>
      </section>

      {/* Main Grid: Active Jobs & Hiring Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <section
          aria-label="Active Job Requisitions"
          className="lg:col-span-2 ciq-card overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/90 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Active Requisitions</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Sample engineering openings and match counts
              </p>
            </div>
            <Link
              to="/jobs"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-1 shrink-0"
            >
              <span>Manage Jobs</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#090D18] border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-5">Job Title</th>
                  <th className="py-3 px-4">Applicants</th>
                  <th className="py-3 px-4">Matches (90%+)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {recruiterStats.recentRequisitions.map((req) => (
                  <tr key={req.id} className="hover:bg-indigo-50/70 dark:hover:bg-indigo-500/10 transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-bold text-slate-900 dark:text-white">{req.title}</p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        {req.department} &middot; Open {req.daysOpen} days
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {req.applicants}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/15 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-500/30">
                        {req.matched} matched
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          req.status === 'Urgent'
                            ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                            : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <Link
                        to="/candidate-search"
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                      >
                        View Candidates
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
            {recruiterStats.recentRequisitions.map((req) => (
              <div key={req.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{req.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {req.department} &middot; Open {req.daysOpen} days
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                      req.status === 'Urgent'
                        ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                        : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-600 dark:text-slate-400">
                    <strong className="text-slate-900 dark:text-white">{req.applicants}</strong> applicants &middot;{' '}
                    <strong className="text-indigo-600 dark:text-indigo-400">{req.matched}</strong> matched
                  </span>
                  <Link
                    to="/candidate-search"
                    className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="Hiring Pipeline" className="ciq-card p-6 space-y-4">
          <div className="pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Hiring Funnel</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">Candidate volume across recruitment stages</p>
          </div>

          <div className="space-y-3.5">
            {funnelStages.map((stageItem) => {
              const widthPct = Math.max(
                4,
                Math.round((stageItem.candidates / maxFunnelCount) * 100)
              );
              return (
                <div key={stageItem.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{stageItem.stage}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{stageItem.candidates}</span>
                  </div>
                  <ProgressBar value={widthPct} tone="violet" />
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Candidate Pipeline Shortlist */}
      <section aria-label="Candidates in Pipeline" className="ciq-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/90 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Candidates in Pipeline</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Select candidates to compare side by side in the Talent Directory
            </p>
          </div>
          <Link
            to="/candidate-search"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-1 shrink-0"
          >
            <span>Compare Selected ({selectedCandidateIds.length})</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {candidates.slice(0, 4).map((cand) => {
            const isSelected = selectedCandidateIds.includes(cand.id);
            return (
              <div
                key={cand.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#121B33] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={cand.avatar}
                    alt={cand.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{cand.name}</span>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30">
                        {cand.matchScore}% Match
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                      {cand.title} &middot; {cand.currentCompany}
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">{cand.status}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCompareClick(cand.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30'
                        : 'bg-slate-50 dark:bg-[#090D18] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80'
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

      {/* Quick Actions */}
      <section
        aria-label="Quick Actions"
        className="ciq-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Quick Actions</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Jump directly to candidate search, job listings, or sample pipeline export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/candidate-search"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 shadow-sm"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Search Candidates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            to="/jobs"
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <Briefcase className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
            <span>Manage Jobs</span>
          </Link>

          <button
            type="button"
            onClick={handleExportPipeline}
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
            <span>Export Pipeline</span>
          </button>
        </div>
      </section>
    </div>
  );
};
