import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { fetchResumeHistory, analyzeResumePdf } from '../services/resumeApi';
import { fetchJobs, toggleSaveJobApi, applyToJobApi } from '../services/jobApi';
import { fetchRoadmap } from '../services/roadmapApi';
import { ScoreRing, ProgressBar, SectionHeading } from '../components/ui/DesignSystem';
import {
  FileText,
  UploadCloud,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  MapPin,
  ChevronRight,
  Sparkles,
  Clock,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';

const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const CandidateDashboard = () => {
  const {
    user,
    authToken,
    isAuthenticated,
    jobs,
    applications,
    savedJobIds,
    toggleSaveJob,
    applyForJob,
    resumeData,
    isAnalyzingResume,
    analyzeStep,
    simulateResumeUpload,
    roadmap,
    addToast,
  } = useApp();

  const [dragOver, setDragOver] = useState(false);
  const [logoFailedIds, setLogoFailedIds] = useState({});
  const fileInputRef = useRef(null);

  const [liveResumes, setLiveResumes] = useState([]);
  const [liveJobs, setLiveJobs] = useState([]);
  const [liveRoadmap, setLiveRoadmap] = useState(null);
  const [isQuickUploading, setIsQuickUploading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!isAuthenticated || !authToken) {
      setLiveResumes([]);
      setLiveJobs([]);
      setLiveRoadmap(null);
      return undefined;
    }

    const loadDashboardData = async () => {
      const [resResult, jobResult, rmResult] = await Promise.allSettled([
        fetchResumeHistory(authToken),
        fetchJobs(authToken),
        fetchRoadmap(authToken),
      ]);
      if (cancelled) return;
      if (resResult.status === 'fulfilled' && Array.isArray(resResult.value)) {
        setLiveResumes(resResult.value);
      }
      if (jobResult.status === 'fulfilled' && Array.isArray(jobResult.value)) {
        setLiveJobs(jobResult.value);
      }
      if (rmResult.status === 'fulfilled' && rmResult.value) {
        setLiveRoadmap(rmResult.value);
      }
    };

    loadDashboardData();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, authToken]);

  const activeJobsSource = isAuthenticated ? liveJobs : jobs;
  const topJobs = [...activeJobsSource]
    .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0))
    .slice(0, 3);
  const highMatchCount = activeJobsSource.filter((j) => (j.matchScore ?? 0) >= 90).length;
  const topMatchScore = topJobs.length > 0 ? (topJobs[0].matchScore ?? 0) : 0;

  const latestLiveResume = liveResumes.length > 0 ? liveResumes[0] : null;
  const displayResumeScore = isAuthenticated
    ? (latestLiveResume?.score ?? 0)
    : resumeData.atsCompatibilityScore;
  const displayResumeName = isAuthenticated
    ? (latestLiveResume?.fileName || 'No resume analyzed yet')
    : resumeData.fileName;
  const displayResumeSub = isAuthenticated
    ? latestLiveResume
      ? `${latestLiveResume.wordCount} words · ${latestLiveResume.modelUsed}`
      : 'Upload a PDF to run real Gemini analysis'
    : `${resumeData.fileSize} · Updated ${resumeData.analyzedAt}`;
  const displayWeaknesses = isAuthenticated
    ? (latestLiveResume?.weaknesses || []).map((w) => ({ term: w }))
    : resumeData.missingKeywords;

  const activePhasesList = isAuthenticated ? (liveRoadmap?.phases || []) : roadmap.phases;
  const completedPhasesCount = isAuthenticated
    ? (liveRoadmap?.completedMilestones ?? 0)
    : roadmap.phases.filter((phase) => phase.status === 'completed').length;
  const totalPhasesCount = isAuthenticated
    ? (liveRoadmap?.totalMilestones ?? 0)
    : roadmap.phases.length;
  const displayReadinessScore = isAuthenticated
    ? (liveRoadmap?.overallReadinessScore ?? 0)
    : roadmap.overallReadinessScore;
  const activePhase =
    activePhasesList.find(
      (phase) => String(phase.status || '').toLowerCase().replace(/_/g, '-') === 'in-progress'
    ) || activePhasesList[0];

  const stageCounts = {
    saved: isAuthenticated
      ? liveJobs.filter((j) => j.saved).length
      : applications.filter((a) => a.stage === 'saved').length,
    applied: isAuthenticated
      ? liveJobs.filter((j) => j.applied).length
      : applications.filter((a) => a.stage === 'applied').length,
    interviewing: isAuthenticated ? 0 : applications.filter((a) => a.stage === 'interviewing').length,
    offered: isAuthenticated ? 0 : applications.filter((a) => a.stage === 'offered').length,
  };

  const isJobSaved = (job) =>
    isAuthenticated ? Boolean(job.saved) : savedJobIds.includes(job.id);

  const isJobApplied = (job) =>
    isAuthenticated
      ? Boolean(job.applied)
      : applications.some((app) => app.jobId === job.id && app.stage !== 'saved');

  const handleToggleSave = async (jobId) => {
    if (!isAuthenticated) {
      toggleSaveJob(jobId);
      return;
    }
    try {
      const updated = await toggleSaveJobApi(authToken, jobId);
      setLiveJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
      addToast(updated.saved ? 'Job saved to your account' : 'Job removed from saved list', 'success');
    } catch (err) {
      addToast(err.message || 'Unable to update saved job.', 'error');
    }
  };

  const handleApply = async (jobId) => {
    if (!isAuthenticated) {
      applyForJob(jobId);
      return;
    }
    try {
      const updated = await applyToJobApi(authToken, jobId, 'Applied via Candidate Dashboard');
      setLiveJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
      addToast(`Application recorded for ${updated.company}!`, 'success');
    } catch (err) {
      addToast(err.message || 'Unable to submit application.', 'error');
    }
  };

  const getStageBadgeStyle = (stage) => {
    switch (stage) {
      case 'offered':
        return 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30';
      case 'interviewing':
        return 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30';
      case 'rejected':
        return 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700';
    }
  };

  const handleQuickUpload = async (file) => {
    if (!file) return;
    const lowerName = file.name.toLowerCase();

    if (isAuthenticated) {
      if (!lowerName.endsWith('.pdf')) {
        addToast('Real backend Resume Analyzer accepts PDF (.pdf) files only.', 'error');
        return;
      }
      if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
        addToast('PDF file must be non-empty and under 5 MB.', 'error');
        return;
      }
      setIsQuickUploading(true);
      try {
        const result = await analyzeResumePdf({ file, token: authToken });
        setLiveResumes((prev) => [result, ...prev]);
        addToast('Resume analyzed and saved to PostgreSQL!', 'success');
      } catch (err) {
        addToast(err.message || 'Resume analysis failed.', 'error');
      } finally {
        setIsQuickUploading(false);
      }
      return;
    }

    const validExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

    if (!validExt) {
      addToast('Please select a PDF or DOCX resume file.', 'error');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      addToast('File exceeds the 5 MB size limit.', 'error');
      return;
    }

    simulateResumeUpload(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer ? e.dataTransfer.files : null;
    if (files && files.length > 0) {
      handleQuickUpload(files[0]);
    }
  };

  const handleFileInput = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleQuickUpload(files[0]);
    }
    e.target.value = '';
  };

  const liveTrackedJobs = isAuthenticated
    ? liveJobs.filter((j) => j.applied || j.saved).slice(0, 3)
    : [];

  return (
    <div className="space-y-9">
      {/* 1. Candidate Dark Hero + Quick Resume Check */}
      <section
        aria-label="Welcome and Quick Resume Check"
        className="rounded-2xl bg-gradient-to-br from-indigo-50/90 via-white to-slate-50 dark:from-[#131C36] dark:via-[#0F1629] dark:to-[#0B101E] border border-indigo-200/80 dark:border-indigo-500/20 p-6 sm:p-8 lg:p-10 shadow-card"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-4">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover ring-2 ring-indigo-500/40 border border-slate-300 dark:border-slate-700 shadow-subtle shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                    Welcome back, {user.name}
                  </p>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      isAuthenticated
                        ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                        : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30'
                    }`}
                  >
                    {isAuthenticated ? 'Live Account' : 'Demo Preview'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 truncate mt-0.5">
                  {[user.title, user.location].filter(Boolean).join(' · ') || 'Candidate Workspace'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                Your career command center, powered by CareerIQ
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
                Benchmark your resume with Gemini AI, inspect skill-matched job roles, and track milestone readiness from one unified workspace.
              </p>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3.5">
              <Link
                to="/resume-analyzer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-sm font-semibold border border-indigo-400/30 shadow-subtle transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Analyze My Resume</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/jobs"
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#090D18] hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors"
              >
                <span>Explore {activeJobsSource.length} matched roles</span>
                <ChevronRight className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-slate-50/90 dark:bg-[#090D18]/90 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <ScoreRing
                    score={displayResumeScore}
                    size={68}
                    strokeWidth={6}
                    label={isAuthenticated ? 'Score' : 'ATS'}
                  />
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">Quick Resume Check</h2>
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate mt-0.5">
                      {displayResumeName}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{displayResumeSub}</p>
                  </div>
                </div>
              </div>

              <ProgressBar value={displayResumeScore} tone="violet" />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                  dragOver
                    ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-500/15'
                    : 'border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0D1322] hover:border-indigo-400 dark:hover:border-indigo-500/60'
                }`}
              >
                {isAnalyzingResume || isQuickUploading ? (
                  <div className="py-2 flex flex-col items-center space-y-2">
                    <div className="w-6 h-6 rounded-full border-2 border-indigo-200 dark:border-indigo-500/30 border-t-indigo-400 animate-spin" />
                    <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                      {isQuickUploading ? 'Analyzing PDF with Gemini AI...' : analyzeStep}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-2">
                    <UploadCloud className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Drop your {isAuthenticated ? 'PDF' : 'PDF/DOCX'} here or{' '}
                      <label className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 cursor-pointer underline underline-offset-2">
                        browse file
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept={isAuthenticated ? '.pdf' : '.pdf,.docx'}
                          className="hidden"
                          onChange={handleFileInput}
                        />
                      </label>
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        Max 5 MB &middot; {isAuthenticated ? 'Saves to PostgreSQL' : 'Preview check'}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Career Insights */}
      <section aria-label="Career Insights" className="space-y-4">
        <SectionHeading
          eyebrow="Readiness Snapshot"
          title="Career Insights"
          subtitle="Your current readiness across resume quality, job matching, skill gaps, and roadmap milestones"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Link to="/resume-analyzer" className="ciq-card-interactive p-5 space-y-3 block">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Resume Score</span>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  isAuthenticated
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                    : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30'
                }`}
              >
                {isAuthenticated ? 'Live' : 'Demo'}
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{displayResumeScore}</span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">/ 100</span>
            </div>
            <ProgressBar value={displayResumeScore} tone="violet" height="h-1.5" />
            <p className="text-xs text-slate-600 dark:text-slate-400 truncate">{displayResumeName}</p>
          </Link>

          <Link to="/jobs" className="ciq-card-interactive p-5 space-y-3 block">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Top Job Match</span>
              <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 px-2.5 py-0.5 rounded-full">
                {highMatchCount} strong fits
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{topMatchScore}%</span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">top role</span>
            </div>
            <ProgressBar value={topMatchScore} tone="violet" height="h-1.5" />
            <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
              {activeJobsSource.length} roles indexed
            </p>
          </Link>

          <Link to="/resume-analyzer" className="ciq-card-interactive p-5 space-y-3 block">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Areas to Strengthen</span>
              <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 px-2.5 py-0.5 rounded-full">
                Focus areas
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {displayWeaknesses.length}
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">gaps spotted</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {displayWeaknesses.length > 0 ? (
                displayWeaknesses.slice(0, 2).map((kw) => (
                  <span
                    key={kw.term}
                    className="text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md border border-slate-300 dark:border-slate-700 truncate max-w-[140px]"
                  >
                    {kw.term}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">Upload a resume to inspect gaps</span>
              )}
            </div>
          </Link>

          <Link to="/career-roadmap" className="ciq-card-interactive p-5 space-y-3 block">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Career Roadmap</span>
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                {completedPhasesCount}/{totalPhasesCount} phases
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{displayReadinessScore}%</span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">ready</span>
            </div>
            <ProgressBar value={displayReadinessScore} tone="emerald" height="h-1.5" />
            <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
              Next: {activePhase?.title || 'Set up your career roadmap'}
            </p>
          </Link>
        </div>
      </section>

      {/* 3. Recommended Jobs */}
      <section aria-label="Recommended Jobs" className="space-y-4">
        <SectionHeading
          eyebrow="Role Alignment"
          title="Recommended Jobs"
          subtitle="Openings ranked by match score against your technical profile"
          action={
            <Link
              to="/jobs"
              className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-1"
            >
              <span>View all {activeJobsSource.length} jobs</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {topJobs.map((job) => {
            const isSaved = isJobSaved(job);
            const applied = isJobApplied(job);
            const logoFailed = logoFailedIds[job.id];
            const displayTags = job.tags || job.requiredSkills || [];

            return (
              <div
                key={job.id}
                className="ciq-card-interactive p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {job.companyLogo && !logoFailed ? (
                        <img
                          src={job.companyLogo}
                          alt={job.company}
                          onError={() =>
                            setLogoFailedIds((prev) => ({ ...prev, [job.id]: true }))
                          }
                          className="w-10 h-10 rounded-xl object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 font-bold text-sm flex items-center justify-center shrink-0">
                          {job.company?.charAt(0) || 'C'}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 truncate">
                          {job.company}
                        </p>
                        <Link
                          to={`/jobs?selected=${job.id}`}
                          className="text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors line-clamp-1"
                        >
                          {job.title}
                        </Link>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleSave(job.id)}
                      aria-label={isSaved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
                      className={`p-2 rounded-xl transition-colors shrink-0 ${
                        isSaved
                          ? 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isSaved ? 'fill-indigo-400 text-indigo-600 dark:text-indigo-400' : ''}`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
                      {typeof job.matchScore === 'number'
                        ? `${job.matchScore}% Match`
                        : 'Ready to Match'}
                    </span>
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{job.salaryRange}</span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                    <span className="truncate">
                      {job.location} &middot; {job.remoteType}
                    </span>
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {displayTags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-medium bg-slate-50 dark:bg-[#090D18] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 px-2.5 py-0.5 rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-3.5 border-t border-slate-200/80 dark:border-slate-800/80">
                  {applied ? (
                    <span className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Applied</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleApply(job.id)}
                      className="flex-1 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors shadow-subtle border border-indigo-400/25"
                    >
                      Apply
                    </button>
                  )}

                  <Link
                    to={`/jobs?selected=${job.id}`}
                    className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#090D18] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 text-xs font-semibold transition-colors"
                  >
                    View
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Pipeline Summary */}
      <section aria-label="Recent Applications" className="ciq-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Your Application Pipeline</h2>
              {(!isAuthenticated || liveTrackedJobs.length === 0) && (
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                  Tracker Sample Preview
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              {stageCounts.applied} applied &middot; {stageCounts.interviewing} interviewing &middot;{' '}
              {stageCounts.offered} offered &middot; {stageCounts.saved} saved
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/interview-prep"
              className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-1.5"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Interview Prep</span>
            </Link>
            <Link
              to="/applications"
              className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-1"
            >
              <span>Manage Applications</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {liveTrackedJobs.length > 0
            ? liveTrackedJobs.map((job) => (
                <Link
                  key={job.id}
                  to={`/jobs?selected=${job.id}`}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white truncate">{job.company}</span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${
                        job.applied
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                          : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30'
                      }`}
                    >
                      {job.applied ? 'Applied' : 'Saved'}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{job.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                    <span className="truncate">{job.location}</span>
                  </p>
                </Link>
              ))
            : applications.slice(0, 3).map((app) => (
                <div
                  key={app.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white truncate">{app.company}</span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${getStageBadgeStyle(
                        app.stage
                      )}`}
                    >
                      {app.stageLabel}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{app.role}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{app.nextAction}</span>
                  </p>
                </div>
              ))}
        </div>
      </section>
    </div>
  );
};
