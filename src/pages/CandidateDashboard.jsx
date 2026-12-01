import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  FileText,
  Briefcase,
  MessageSquare,
  Compass,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  ChevronRight,
  MapPin
} from 'lucide-react';

export const CandidateDashboard = () => {
  const {
    user,
    jobs,
    applications,
    savedJobIds,
    toggleSaveJob,
    resumeData,
    roadmap
  } = useApp();

  const activeApplications = applications.filter(
    (a) => a.stage === 'applied' || a.stage === 'interviewing' || a.stage === 'offered'
  );

  const stageCounts = {
    saved: applications.filter((a) => a.stage === 'saved').length,
    applied: applications.filter((a) => a.stage === 'applied').length,
    interviewing: applications.filter((a) => a.stage === 'interviewing').length,
    offered: applications.filter((a) => a.stage === 'offered').length
  };

  const topJobs = [...jobs].sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
  const highMatchCount = jobs.filter((j) => j.matchScore >= 90).length;

  const completedPhasesCount = roadmap.phases.filter(
    (phase) => phase.status === 'completed'
  ).length;
  const activePhase =
    roadmap.phases.find((phase) => phase.status === 'in-progress') || roadmap.phases[0];

  const userSubtitle = [user.title, user.currentCompany || user.company, user.location]
    .filter(Boolean)
    .join(' · ');

  const isJobApplied = (jobId) =>
    applications.some((app) => app.jobId === jobId && app.stage !== 'saved');

  const getStageBadgeStyle = (stage) => {
    switch (stage) {
      case 'offered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'interviewing':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const quickActions = [
    {
      title: 'Resume Analyzer',
      description: `Current ATS score: ${resumeData.atsCompatibilityScore}/100`,
      path: '/resume-analyzer',
      icon: FileText
    },
    {
      title: 'Find Jobs',
      description: `${highMatchCount} roles with 90%+ match`,
      path: '/jobs',
      icon: Briefcase
    },
    {
      title: 'Interview Preparation',
      description: 'Practice technical & STAR questions',
      path: '/interview-prep',
      icon: MessageSquare
    },
    {
      title: 'Career Roadmap',
      description: `${completedPhasesCount} of ${roadmap.phases.length} milestones completed`,
      path: '/career-roadmap',
      icon: Compass
    }
  ];

  return (
    <div className="space-y-6">
      {/* 1. Welcome Section */}
      <section
        aria-label="Welcome"
        className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 truncate">
              Welcome back, {user.name}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Track your career preparation, explore matched roles, and manage your applications.
            </p>
            {userSubtitle && (
              <p className="text-xs text-slate-500 mt-1 truncate">{userSubtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <Link
            to="/resume-analyzer"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
          >
            Analyze Resume
          </Link>
          <Link
            to="/jobs"
            className="px-4 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold transition-colors"
          >
            Browse Jobs
          </Link>
        </div>
      </section>

      {/* 2. Profile & Career Progress */}
      <section
        aria-label="Profile and Career Progress"
        className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Career Progress</h2>
            <p className="text-xs text-slate-500">
              Target: {roadmap.targetRole} · Estimated timeline: {roadmap.estimatedTimeToAchieve}
            </p>
          </div>
          <Link
            to="/career-roadmap"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Open Roadmap</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {/* Resume Readiness */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">ATS Resume Score</span>
              <span className="font-semibold text-slate-900">
                {resumeData.atsCompatibilityScore} / 100
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: `${resumeData.atsCompatibilityScore}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 truncate">
              Active file: {resumeData.fileName}
            </p>
          </div>

          {/* Roadmap Readiness */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">Roadmap Readiness</span>
              <span className="font-semibold text-slate-900">
                {roadmap.overallReadinessScore}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: `${roadmap.overallReadinessScore}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 truncate">
              Current focus: {activePhase?.title}
            </p>
          </div>

          {/* Job Search Activity */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">Application Activity</span>
              <span className="font-semibold text-slate-900">
                {activeApplications.length} active
              </span>
            </div>
            <div className="flex items-center gap-4 pt-0.5 text-xs text-slate-600">
              <span>
                <strong className="text-slate-900">{stageCounts.interviewing}</strong> in interviews
              </span>
              <span>
                <strong className="text-slate-900">{savedJobIds.length}</strong> saved jobs
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {highMatchCount} open roles match 90%+ of your skills
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* 3. Recommended Jobs */}
        <section
          aria-label="Recommended Jobs"
          className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recommended Jobs</h2>
              <p className="text-xs text-slate-500">
                Top matches based on your profile and technical skills
              </p>
            </div>
            <Link
              to="/jobs"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 shrink-0"
            >
              <span>All {jobs.length} jobs</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-200">
            {topJobs.map((job) => {
              const isSaved = savedJobIds.includes(job.id);
              const applied = isJobApplied(job.id);

              return (
                <div
                  key={job.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <img
                      src={job.companyLogo}
                      alt={job.company}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          to={`/jobs?selected=${job.id}`}
                          className="text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                        >
                          {job.title}
                        </Link>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                          {job.matchScore}% Match
                        </span>
                        {applied && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            Applied
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-600 mt-1 flex-wrap">
                        <span className="font-medium text-slate-800">{job.company}</span>
                        <span className="text-slate-300">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {job.location} ({job.remoteType})
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="font-medium text-slate-800">{job.salaryRange}</span>
                      </div>

                      <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
                        {job.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200/70"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 sm:self-center">
                    <button
                      type="button"
                      onClick={() => toggleSaveJob(job.id)}
                      aria-label={isSaved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
                      className={`p-2 rounded-lg border text-xs transition-colors ${
                        isSaved
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                      }`}
                      title={isSaved ? 'Saved' : 'Save job'}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-blue-600 text-blue-600' : ''}`} />
                    </button>

                    <Link
                      to={`/jobs?selected=${job.id}`}
                      className="px-3 py-2 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-800 hover:text-blue-700 border border-slate-200 hover:border-blue-200 text-xs font-semibold transition-colors inline-flex items-center gap-1"
                    >
                      <span>View Role</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Applications Overview + Quick Actions */}
        <div className="space-y-6">
          {/* 4. Applications Overview */}
          <section
            aria-label="Applications Overview"
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Applications</h2>
                <p className="text-xs text-slate-500">{applications.length} total tracked</p>
              </div>
              <Link
                to="/applications"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
              >
                <span>Manage</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Simple Status Summary Row */}
            <div className="grid grid-cols-4 divide-x divide-slate-200 border-b border-slate-200 bg-slate-50 text-center py-2.5">
              <div>
                <div className="text-sm font-bold text-slate-900">{stageCounts.saved}</div>
                <div className="text-[11px] text-slate-500">Saved</div>
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">{stageCounts.applied}</div>
                <div className="text-[11px] text-slate-500">Applied</div>
              </div>
              <div>
                <div className="text-sm font-bold text-blue-700">{stageCounts.interviewing}</div>
                <div className="text-[11px] text-slate-500">Interview</div>
              </div>
              <div>
                <div className="text-sm font-bold text-emerald-700">{stageCounts.offered}</div>
                <div className="text-[11px] text-slate-500">Offered</div>
              </div>
            </div>

            {/* Recent Applications */}
            <div className="divide-y divide-slate-100">
              {applications.slice(0, 3).map((app) => (
                <div key={app.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 truncate">
                      {app.company}
                    </span>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-full border shrink-0 ${getStageBadgeStyle(
                        app.stage
                      )}`}
                    >
                      {app.stageLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 truncate">{app.role}</p>
                  <p className="text-[11px] text-slate-500 mt-1.5 flex items-start gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{app.nextAction}</span>
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Quick Actions */}
          <section
            aria-label="Quick Actions"
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">Quick Actions</h2>
              <p className="text-xs text-slate-500">Jump directly into key tools</p>
            </div>

            <div className="divide-y divide-slate-100">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.path}
                    to={action.path}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {action.title}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {action.description}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
