import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  fetchJobs,
  runJobMatching,
  toggleSaveJobApi,
  applyToJobApi,
} from '../services/jobApi';
import { fetchResumeHistory } from '../services/resumeApi';
import {
  PageHeader,
  ScoreRing,
  ProgressBar,
  StatusNotice,
} from '../components/ui/DesignSystem';
import {
  Search,
  Briefcase,
  MapPin,
  Clock,
  Bookmark,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Check,
  Send,
  Sparkles,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { CompanyLogo } from '../components/CompanyLogo';

export const JobMatchingPage = () => {
  const {
    demoJobs,
    syncLiveJobs,
    savedJobIds,
    toggleSaveJob,
    applyForJob,
    applications,
    authToken,
    canUseLiveApi,
    addToast,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const detailsRef = useRef(null);
  const listRef = useRef(null);

  const [liveJobs, setLiveJobs] = useState([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const [isMatching, setIsMatching] = useState(false);
  const [jobsError, setJobsError] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [latestResumeFile, setLatestResumeFile] = useState('');
  const [matchSummary, setMatchSummary] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedRemote, setSelectedRemote] = useState('all');
  const [selectedExperience, setSelectedExperience] = useState('all');
  const [minMatch, setMinMatch] = useState(0);
  const [selectedTag, setSelectedTag] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const [applyModalJob, setApplyModalJob] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!canUseLiveApi) {
      setLiveJobs([]);
      setMatchSummary(null);
      setJobsError('');
      return undefined;
    }

    const loadData = async () => {
      setIsLoadingJobs(true);
      setJobsError('');
      try {
        const [jobsResp, historyResp] = await Promise.all([
          fetchJobs(authToken),
          fetchResumeHistory(authToken).catch(() => []),
        ]);
        if (cancelled) return;

        const jobList = Array.isArray(jobsResp) ? jobsResp : [];
        setLiveJobs(jobList);
        syncLiveJobs(jobList);

        if (Array.isArray(historyResp) && historyResp.length > 0) {
          const latest = historyResp[0];
          setLatestResumeFile(latest.fileName || '');
          if (Array.isArray(latest.skillsDetected) && latest.skillsDetected.length > 0) {
            setSkillsInput((prev) => prev || latest.skillsDetected.join(', '));
          }
        }
      } catch (err) {
        if (!cancelled) {
          setJobsError(err.message || 'Backend unavailable — showing curated sample roles.');
        }
      } finally {
        if (!cancelled) {
          setIsLoadingJobs(false);
        }
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, [canUseLiveApi, authToken, syncLiveJobs]);

  const usingBackendJobs = canUseLiveApi && liveJobs.length > 0;

  const normalizedJobs = useMemo(() => {
    if (usingBackendJobs) {
      return liveJobs.map((job) => ({
        ...job,
        employmentType: job.employmentType || 'Full-time',
        postedDate: job.postedDate || 'Recently posted',
        tags: job.requiredSkills || [],
        matchedSkills: job.matchedSkills || [],
        missingSkills: job.missingSkills || [],
        responsibilities: job.responsibilities || [],
        requirements: job.requirements || [],
      }));
    }

    return demoJobs.map((job) => ({
      ...job,
      employmentType: job.employmentType || 'Full-time',
      postedDate: job.postedDate || 'Recently posted',
      requiredSkills: job.tags || [],
      matchedSkills: job.matchedSkills || [],
      missingSkills: job.missingSkills || [],
      matchExplanation: job.matchExplanation || null,
      matchSource: job.matchSource || 'SAMPLE_PREVIEW',
      saved: savedJobIds.includes(job.id),
      applied: applications.some((app) => app.jobId === job.id && app.stage !== 'saved'),
    }));
  }, [usingBackendJobs, liveJobs, demoJobs, savedJobIds, applications]);

  const selectedJobId = searchParams.get('selected') || normalizedJobs[0]?.id;

  const uniqueLocations = useMemo(
    () => Array.from(new Set(normalizedJobs.map((j) => j.location).filter(Boolean))),
    [normalizedJobs]
  );

  const allTags = useMemo(
    () => Array.from(new Set(normalizedJobs.flatMap((j) => j.tags || []))),
    [normalizedJobs]
  );

  const filteredJobs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = normalizedJobs.filter((job) => {
      const matchesSearch =
        !query ||
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        (job.tags || []).some((t) => t.toLowerCase().includes(query));

      const matchesLocation =
        selectedLocation === 'all' || job.location === selectedLocation;

      const matchesRemote =
        selectedRemote === 'all' ||
        (job.remoteType || '').toLowerCase().includes(selectedRemote.toLowerCase());

      const expLower = (job.experienceLevel || '').toLowerCase();
      const matchesExperience =
        selectedExperience === 'all' ||
        (selectedExperience === 'entry' &&
          (expLower.includes('entry') || expLower.includes('mid'))) ||
        (selectedExperience === 'senior' && expLower.includes('senior')) ||
        (selectedExperience === 'staff' &&
          (expLower.includes('staff') || expLower.includes('lead')));

      const score = job.matchScore;
      const matchesScore = minMatch === 0 || (typeof score === 'number' && score >= minMatch);
      const matchesTag = !selectedTag || (job.tags || []).includes(selectedTag);

      return (
        matchesSearch &&
        matchesLocation &&
        matchesRemote &&
        matchesExperience &&
        matchesScore &&
        matchesTag
      );
    });

    if (sortBy === 'match') {
      return [...filtered].sort((a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1));
    }
    return filtered;
  }, [
    normalizedJobs,
    searchTerm,
    selectedLocation,
    selectedRemote,
    selectedExperience,
    minMatch,
    selectedTag,
    sortBy,
  ]);

  const activeJob =
    filteredJobs.find((j) => j.id === selectedJobId) ||
    normalizedJobs.find((j) => j.id === selectedJobId) ||
    filteredJobs[0] ||
    normalizedJobs[0];

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedLocation('all');
    setSelectedRemote('all');
    setSelectedExperience('all');
    setMinMatch(0);
    setSelectedTag('');
    setSortBy('default');
  };

  const handleSelectJob = (jobId) => {
    setSearchParams({ selected: jobId });
    if (window.innerWidth < 1024 && detailsRef.current) {
      setTimeout(() => {
        detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }
  };

  const handleRunMatching = async (e) => {
    e.preventDefault();
    setJobsError('');

    const parsedSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setIsMatching(true);
    try {
      const summary = await runJobMatching(authToken, {
        skills: parsedSkills,
        useAi: true,
      });
      const updatedJobs = summary.jobs || [];
      setLiveJobs(updatedJobs);
      syncLiveJobs(updatedJobs);
      setMatchSummary(summary);
      if (summary.jobs && summary.jobs.length > 0) {
        setSearchParams({ selected: summary.jobs[0].id });
      }
      addToast(
        summary.matchSource === 'GEMINI_AI'
          ? 'AI Job Matching completed via Gemini AI.'
          : 'Job Matching completed using resume & skill overlap.',
        'success'
      );
    } catch (err) {
      const msg = err.message || 'Failed to run job matching.';
      setJobsError(msg);
      addToast(msg, 'error');
    } finally {
      setIsMatching(false);
    }
  };

  const handleToggleSave = async (job) => {
    if (!usingBackendJobs) {
      toggleSaveJob(job.id);
      return;
    }

    try {
      const updated = await toggleSaveJobApi(authToken, job.id);
      const nextList = liveJobs.map((item) => (item.id === updated.id ? updated : item));
      setLiveJobs(nextList);
      syncLiveJobs(nextList);
      addToast(updated.saved ? 'Job saved to your workspace.' : 'Removed from saved jobs.', 'info');
    } catch (err) {
      addToast(err.message || 'Could not update saved status.', 'error');
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!applyModalJob) return;

    if (!usingBackendJobs) {
      applyForJob(applyModalJob.id, coverNote);
      setApplyModalJob(null);
      setCoverNote('');
      return;
    }

    setIsApplying(true);
    try {
      const updated = await applyToJobApi(authToken, applyModalJob.id, coverNote);
      const nextList = liveJobs.map((item) => (item.id === updated.id ? updated : item));
      setLiveJobs(nextList);
      syncLiveJobs(nextList);
      addToast(`Application submitted for ${updated.title} at ${updated.company}.`, 'success');
      setApplyModalJob(null);
      setCoverNote('');
    } catch (err) {
      addToast(err.message || 'Could not submit application.', 'error');
    } finally {
      setIsApplying(false);
    }
  };

  const formatSourceLabel = (source) => {
    if (source === 'GEMINI_AI') return 'Gemini AI Match';
    if (source === 'SKILL_OVERLAP') return 'Skill Overlap Match';
    return 'Sample Match';
  };

  return (
    <div className="space-y-7">
      <PageHeader
        tinted
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'AI Job Matching' },
        ]}
        badge={
          <>
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>AI Job Matching Engine</span>
          </>
        }
        badgeTone="violet"
        title="Find roles tailored to your real skills"
        subtitle="Match curated sample openings against your resume skills with Gemini AI, inspect skill gaps, and track saved roles — no login required."
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-semibold px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
              Sample Curated Listings
            </span>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-[#090D18] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 shadow-subtle">
              Showing {filteredJobs.length} of {normalizedJobs.length} jobs
            </div>
          </div>
        }
      />

      <form onSubmit={handleRunMatching} className="ciq-card p-5 sm:p-6 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <label
              htmlFor="matching-skills-input"
              className="text-xs font-bold text-slate-900 dark:text-white block"
            >
              Your Skills for AI Job Matching
            </label>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {latestResumeFile
                ? `Pre-loaded from latest analyzed resume (${latestResumeFile}). Edit or append comma-separated skills.`
                : 'Enter comma-separated skills (or upload a PDF in Resume Analyzer to auto-populate).'}
            </p>
          </div>

          {matchSummary && (
            <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 self-start sm:self-auto">
              {formatSourceLabel(matchSummary.matchSource)}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="matching-skills-input"
            type="text"
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            placeholder="e.g. Java, Spring Boot, PostgreSQL, React, Docker"
            className="ciq-input flex-1 text-xs sm:text-sm py-2.5"
          />
          <button
            type="submit"
            disabled={isMatching || isLoadingJobs}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 border border-indigo-400/30 shadow-subtle transition-all disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isMatching ? 'Matching...' : 'Match Jobs to My Skills'}</span>
          </button>
        </div>

        {jobsError && <StatusNotice tone="warning">{jobsError}</StatusNotice>}
      </form>

      {/* Search & Filters */}
      <section aria-label="Job Search and Filters" className="ciq-card p-4 sm:p-5 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search job title, company, or skills..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:text-slate-400"
            />
          </div>

          <div>
            <select
              aria-label="Filter by location"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="ciq-select"
            >
              <option value="all">All Locations</option>
              {uniqueLocations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              aria-label="Filter by job type"
              value={selectedRemote}
              onChange={(e) => setSelectedRemote(e.target.value)}
              className="ciq-select"
            >
              <option value="all">All Job Types</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </div>

          <div>
            <select
              aria-label="Filter by experience level"
              value={selectedExperience}
              onChange={(e) => setSelectedExperience(e.target.value)}
              className="ciq-select"
            >
              <option value="all">All Experience</option>
              <option value="entry">Entry / Mid (1-4 yrs)</option>
              <option value="senior">Senior (4+ yrs)</option>
              <option value="staff">Lead / Staff (7+ yrs)</option>
            </select>
          </div>

          <div>
            <select
              aria-label="Sort jobs"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="ciq-select"
            >
              <option value="default">Sort: Featured</option>
              <option value="match">Sort: Highest Match</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            <span className="text-slate-600 dark:text-slate-400 text-[11px] font-semibold mr-1">Skills:</span>
            {allTags.slice(0, 8).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-colors ${
                  selectedTag === tag
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-slate-50 dark:bg-[#090D18] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:border-slate-700'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-600 dark:text-slate-400 whitespace-nowrap">Min Match:</span>
              <input
                type="range"
                min="0"
                max="90"
                step="10"
                value={minMatch}
                onChange={(e) => setMinMatch(Number(e.target.value))}
                aria-label="Minimum match percentage"
                className="w-24 accent-indigo-500"
              />
              <span className="font-bold text-indigo-700 dark:text-indigo-300 w-9">{minMatch}%+</span>
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-50 dark:bg-[#090D18] hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl transition-colors whitespace-nowrap"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </section>

      {/* Main Split View */}
      {isLoadingJobs ? (
        <div className="ciq-card p-12 text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-200 dark:border-indigo-500/30 border-t-indigo-400 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Loading jobs from PostgreSQL...</p>
        </div>
      ) : filteredJobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No job openings match your filters"
          description="Try lowering the minimum match percentage or clearing your active filters."
          actionLabel="Clear All Filters"
          onAction={handleResetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div ref={listRef} className="lg:col-span-5 space-y-3">
            {filteredJobs.map((job) => {
              const isSelected = activeJob?.id === job.id;
              const isSaved = Boolean(job.saved);
              const applied = Boolean(job.applied);

              return (
                <div
                  key={job.id}
                  onClick={() => handleSelectJob(job.id)}
                  className={`rounded-2xl border p-4 sm:p-5 cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-50/70 dark:bg-[#121B33] border-indigo-400 dark:border-indigo-500/60 shadow-card-hover'
                      : 'bg-white dark:bg-[#0F1629]/95 border-slate-200 dark:border-slate-800/90 shadow-card hover:border-indigo-300 dark:hover:border-indigo-500/35 hover:bg-indigo-50/70 dark:hover:bg-[#11192E]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <CompanyLogo company={job.company} size="md" />
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{job.title}</h3>
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mt-0.5">{job.company}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleSave(job);
                      }}
                      aria-label={isSaved ? `Unsave ${job.title}` : `Save ${job.title}`}
                      className={`p-2 rounded-xl border transition-colors shrink-0 ${
                        isSaved
                          ? 'border-indigo-300 dark:border-indigo-500/40 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-800 dark:text-slate-200'
                      }`}
                      title={isSaved ? 'Saved' : 'Save job'}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-indigo-400' : ''}`} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">{job.salaryRange}</span>
                    {typeof job.matchScore === 'number' ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
                        {job.matchScore}% Match
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        Run match
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                      {job.location}
                    </span>
                    <span className="text-slate-400 dark:text-slate-600">&middot;</span>
                    <span>{job.remoteType}</span>
                    <span className="text-slate-400 dark:text-slate-600">&middot;</span>
                    <span>{job.experienceLevel}</span>
                    <span className="text-slate-400 dark:text-slate-600">&middot;</span>
                    <span>{job.employmentType || 'Full-time'}</span>
                  </div>

                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>Posted {job.postedDate || 'Recently'}</span>
                    </span>
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Sample role</span>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                    {(job.tags || []).slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-medium bg-slate-50 dark:bg-[#090D18] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 px-2 py-0.5 rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {applied && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                      <Check className="w-3.5 h-3.5" />
                      <span>Applied</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {activeJob && (
            <div
              ref={detailsRef}
              className="lg:col-span-7 ciq-card p-6 sm:p-7 space-y-6 lg:sticky lg:top-20"
            >
              <div className="lg:hidden pb-2 border-b border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => listRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to job listings</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-start gap-3.5 min-w-0">
                  <CompanyLogo company={activeJob.company} size="lg" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">{activeJob.title}</h2>
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                        Sample Role
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 mt-1 flex-wrap">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{activeJob.company}</span>
                      <span className="text-slate-400 dark:text-slate-600">&middot;</span>
                      <span>{activeJob.location}</span>
                      <span className="text-slate-400 dark:text-slate-600">&middot;</span>
                      <span className="text-indigo-700 dark:text-indigo-300 font-semibold">{activeJob.remoteType}</span>
                      <span className="text-slate-400 dark:text-slate-600">&middot;</span>
                      <span>{activeJob.employmentType || 'Full-time'}</span>
                      <span className="text-slate-400 dark:text-slate-600">&middot;</span>
                      <span>Posted {activeJob.postedDate || 'Recently'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleToggleSave(activeJob)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                      activeJob.saved
                        ? 'border-indigo-300 dark:border-indigo-500/40 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#090D18] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        activeJob.saved ? 'fill-indigo-400 text-indigo-600 dark:text-indigo-400' : ''
                      }`}
                    />
                    <span>{activeJob.saved ? 'Saved' : 'Save Job'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(activeJob.applied)}
                    onClick={() => setApplyModalJob(activeJob)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-emerald-50 dark:disabled:bg-emerald-500/15 disabled:text-emerald-700 dark:disabled:text-emerald-300 disabled:border-emerald-200 dark:disabled:border-emerald-500/30 border border-indigo-400/25 text-white font-semibold text-xs transition-colors inline-flex items-center gap-1.5 shadow-subtle"
                  >
                    {activeJob.applied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Applied</span>
                      </>
                    ) : (
                      <span>Apply Now</span>
                    )}
                  </button>
                </div>
              </div>

              {typeof activeJob.matchScore === 'number' && (
                <div className="bg-slate-50 dark:bg-[#090D18] rounded-2xl p-5 border border-indigo-200/80 dark:border-indigo-500/25 space-y-4">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4">
                      <ScoreRing score={activeJob.matchScore} size={74} strokeWidth={6} label="Match" />
                      <div>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 inline-block mb-1">
                          {formatSourceLabel(activeJob.matchSource)}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {activeJob.matchScore}% Overall Compatibility
                        </h3>
                      </div>
                    </div>
                  </div>

                  <ProgressBar value={activeJob.matchScore} tone="violet" />

                  {activeJob.matchExplanation && (
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        AI Compatibility &amp; Skill Gap Analysis
                      </p>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {activeJob.matchExplanation}
                      </p>
                    </div>
                  )}

                  {(activeJob.matchedSkills?.length > 0 || activeJob.missingSkills?.length > 0) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                      <div className="p-3.5 rounded-xl bg-white dark:bg-[#0F1629] border border-emerald-200/80 dark:border-emerald-500/25">
                        <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 mb-2">
                          Matched Skills ({activeJob.matchedSkills.length})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {activeJob.matchedSkills.map((skill) => (
                            <span
                              key={skill}
                              className="text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-200/80 dark:border-emerald-500/25"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white dark:bg-[#0F1629] border border-amber-200/80 dark:border-amber-500/25">
                        <p className="text-[11px] font-bold text-amber-800 dark:text-amber-300 mb-2">
                          Missing Skills ({activeJob.missingSkills.length})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {activeJob.missingSkills.length > 0 ? (
                            activeJob.missingSkills.map((skill) => (
                              <span
                                key={skill}
                                className="text-[11px] font-semibold bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-md border border-amber-200/80 dark:border-amber-500/25"
                              >
                                {skill}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                              All required skills matched!
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D18]">
                  <span className="text-slate-600 dark:text-slate-400 block text-[11px]">Salary Range</span>
                  <span className="font-bold text-slate-900 dark:text-white mt-0.5 block">
                    {activeJob.salaryRange}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D18]">
                  <span className="text-slate-600 dark:text-slate-400 block text-[11px]">Experience Required</span>
                  <span className="font-bold text-slate-900 dark:text-white mt-0.5 block">
                    {activeJob.experienceLevel}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D18]">
                  <span className="text-slate-600 dark:text-slate-400 block text-[11px]">Employment Type</span>
                  <span className="font-bold text-slate-900 dark:text-white mt-0.5 block">
                    {activeJob.employmentType || 'Full-time'}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D18]">
                  <span className="text-slate-600 dark:text-slate-400 block text-[11px]">Work Mode &amp; Posted</span>
                  <span className="font-bold text-slate-900 dark:text-white mt-0.5 block">
                    {activeJob.remoteType} &middot; {activeJob.postedDate || 'Recent'}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Job Description
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeJob.description}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Required Skills
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {(activeJob.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-medium bg-slate-50 dark:bg-[#090D18] text-slate-800 dark:text-slate-200 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {activeJob.responsibilities?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                    Responsibilities
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {activeJob.responsibilities.map((resp, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
                        <span>{resp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeJob.requirements?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                    Qualifications
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {activeJob.requirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs flex-wrap">
                <span className="text-slate-600 dark:text-slate-400">Preparing for interviews for this role?</span>
                <button
                  type="button"
                  onClick={() => navigate('/interview-prep')}
                  className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-1"
                >
                  <span>Practice Interview Questions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {applyModalJob && (
        <Modal
          isOpen={!!applyModalJob}
          onClose={() => setApplyModalJob(null)}
          title={`Apply to ${applyModalJob.company}`}
          subtitle={applyModalJob.title}
        >
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Role Match:</span>
                <span className="text-indigo-700 dark:text-indigo-300 font-bold">
                  {typeof applyModalJob.matchScore === 'number'
                    ? `${applyModalJob.matchScore}% Match`
                    : 'Not matched yet'}
                </span>
              </div>
              {latestResumeFile && (
                <p className="text-slate-600 dark:text-slate-400">Latest resume: {latestResumeFile}</p>
              )}
            </div>

            <div>
              <label className="ciq-label">Note to Hiring Team (Optional)</label>
              <textarea
                rows={3}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                placeholder="Share a brief note about your interest and relevant experience..."
                className="ciq-input text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setApplyModalJob(null)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isApplying}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isApplying ? 'Submitting...' : 'Submit Application'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
