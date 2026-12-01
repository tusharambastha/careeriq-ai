import React, { useState, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Search,
  Briefcase,
  MapPin,
  Bookmark,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Check,
  Send
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';

export const JobMatchingPage = () => {
  const {
    jobs,
    savedJobIds,
    toggleSaveJob,
    applyForJob,
    applications,
    resumeData
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const detailsRef = useRef(null);
  const listRef = useRef(null);

  const selectedJobId = searchParams.get('selected') || jobs[0]?.id;

  // Filter & sort states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedRemote, setSelectedRemote] = useState('all');
  const [selectedExperience, setSelectedExperience] = useState('all');
  const [minMatch, setMinMatch] = useState(80);
  const [selectedTag, setSelectedTag] = useState('');
  const [sortBy, setSortBy] = useState('default');

  // Apply modal
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [coverNote, setCoverNote] = useState('');

  const uniqueLocations = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.location))),
    [jobs]
  );

  const allTags = useMemo(
    () => Array.from(new Set(jobs.flatMap((j) => j.tags))),
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = jobs.filter((job) => {
      const matchesSearch =
        !query ||
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.tags.some((t) => t.toLowerCase().includes(query));

      const matchesLocation =
        selectedLocation === 'all' || job.location === selectedLocation;

      const matchesRemote =
        selectedRemote === 'all' ||
        job.remoteType.toLowerCase().includes(selectedRemote.toLowerCase());

      const matchesExperience =
        selectedExperience === 'all' ||
        (selectedExperience === 'senior' &&
          job.experienceLevel.toLowerCase().includes('senior')) ||
        (selectedExperience === 'staff' &&
          (job.experienceLevel.toLowerCase().includes('staff') ||
            job.experienceLevel.toLowerCase().includes('lead')));

      const matchesScore = job.matchScore >= minMatch;
      const matchesTag = !selectedTag || job.tags.includes(selectedTag);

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
      return [...filtered].sort((a, b) => b.matchScore - a.matchScore);
    }
    return filtered;
  }, [
    jobs,
    searchTerm,
    selectedLocation,
    selectedRemote,
    selectedExperience,
    minMatch,
    selectedTag,
    sortBy
  ]);

  const activeJob =
    filteredJobs.find((j) => j.id === selectedJobId) ||
    jobs.find((j) => j.id === selectedJobId) ||
    filteredJobs[0] ||
    jobs[0];

  const isJobApplied = (jobId) =>
    applications.some((app) => app.jobId === jobId && app.stage !== 'saved');

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedLocation('all');
    setSelectedRemote('all');
    setSelectedExperience('all');
    setMinMatch(80);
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

  const handleApplySubmit = (e) => {
    e.preventDefault();
    if (applyModalJob) {
      applyForJob(applyModalJob.id, coverNote);
      setApplyModalJob(null);
      setCoverNote('');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Find Your Next Opportunity
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Explore sample openings matched against your skills, work preferences, and target level.
          </p>
        </div>

        <div className="text-xs font-semibold text-slate-800 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 self-start sm:self-auto shrink-0">
          Showing {filteredJobs.length} of {jobs.length} jobs
        </div>
      </section>

      {/* 2. Search & Filters */}
      <section
        aria-label="Job Search and Filters"
        className="bg-white rounded-xl border border-slate-200 p-4 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Search Input */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search job title, company, or skills..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 focus:bg-white text-slate-900"
            />
          </div>

          {/* Location Filter */}
          <div>
            <select
              aria-label="Filter by location"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 font-medium text-slate-700"
            >
              <option value="all">All Locations</option>
              {uniqueLocations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Work Mode Filter */}
          <div>
            <select
              aria-label="Filter by job type"
              value={selectedRemote}
              onChange={(e) => setSelectedRemote(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 font-medium text-slate-700"
            >
              <option value="all">All Job Types</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </div>

          {/* Experience Filter */}
          <div>
            <select
              aria-label="Filter by experience level"
              value={selectedExperience}
              onChange={(e) => setSelectedExperience(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 font-medium text-slate-700"
            >
              <option value="all">All Experience</option>
              <option value="senior">Senior (4-5+ yrs)</option>
              <option value="staff">Lead / Staff (7+ yrs)</option>
            </select>
          </div>

          {/* Sort Option */}
          <div>
            <select
              aria-label="Sort jobs"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 font-medium text-slate-700"
            >
              <option value="default">Sort: Featured</option>
              <option value="match">Sort: Highest Match</option>
            </select>
          </div>
        </div>

        {/* Second Row: Min Match Slider, Skill Tags & Reset */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2.5 border-t border-slate-100">
          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            <span className="text-slate-500 text-[11px] font-medium mr-1">Skills:</span>
            {allTags.slice(0, 8).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  selectedTag === tag
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 whitespace-nowrap">Min Match:</span>
              <input
                type="range"
                min="75"
                max="95"
                step="5"
                value={minMatch}
                onChange={(e) => setMinMatch(Number(e.target.value))}
                aria-label="Minimum match percentage"
                className="w-24 accent-blue-600"
              />
              <span className="font-semibold text-blue-700 w-9">{minMatch}%+</span>
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </section>

      {/* Main Split Layout: 3. Job Listings & 4. Job Details */}
      {filteredJobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No job openings match your filters"
          description="Try lowering the minimum match percentage or clearing your active filters."
          actionLabel="Clear All Filters"
          onAction={handleResetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 3. Job Listings */}
          <div ref={listRef} className="lg:col-span-5 space-y-3">
            {filteredJobs.map((job) => {
              const isSelected = activeJob?.id === job.id;
              const isSaved = savedJobIds.includes(job.id);
              const applied = isJobApplied(job.id);

              return (
                <div
                  key={job.id}
                  onClick={() => handleSelectJob(job.id)}
                  className={`bg-white rounded-xl border p-4 cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/20'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <img
                        src={job.companyLogo}
                        alt={job.company}
                        className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                          {job.title}
                        </h3>
                        <p className="text-xs font-medium text-slate-600 mt-0.5">
                          {job.company}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSaveJob(job.id);
                      }}
                      aria-label={isSaved ? `Unsave ${job.title}` : `Save ${job.title}`}
                      className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                        isSaved
                          ? 'border-blue-200 bg-blue-50 text-blue-600'
                          : 'border-slate-200 text-slate-400 hover:text-slate-700'
                      }`}
                      title={isSaved ? 'Saved' : 'Save job'}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-blue-600' : ''}`} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900">{job.salaryRange}</span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                      {job.matchScore}% Match
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-600 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {job.location}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span>{job.remoteType}</span>
                    <span className="text-slate-300">·</span>
                    <span>{job.experienceLevel}</span>
                  </div>

                  <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                    {job.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200/70"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {applied && (
                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-emerald-700 font-semibold">
                      <Check className="w-3.5 h-3.5" />
                      <span>Applied</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 4. Job Details Pane */}
          {activeJob && (
            <div
              ref={detailsRef}
              className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-6 lg:sticky lg:top-20"
            >
              {/* Mobile jump back to list */}
              <div className="lg:hidden pb-2 border-b border-slate-100">
                <button
                  type="button"
                  onClick={() => listRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to job listings</span>
                </button>
              </div>

              {/* Details Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="flex items-start gap-3.5 min-w-0">
                  <img
                    src={activeJob.companyLogo}
                    alt={activeJob.company}
                    className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-slate-900">{activeJob.title}</h2>
                    <div className="flex items-center gap-2 text-xs text-slate-600 mt-1 flex-wrap">
                      <span className="font-semibold text-slate-800">{activeJob.company}</span>
                      <span className="text-slate-300">·</span>
                      <span>{activeJob.location}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-blue-700 font-medium">{activeJob.remoteType}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => toggleSaveJob(activeJob.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                      savedJobIds.includes(activeJob.id)
                        ? 'border-blue-200 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        savedJobIds.includes(activeJob.id) ? 'fill-blue-600 text-blue-600' : ''
                      }`}
                    />
                    <span>{savedJobIds.includes(activeJob.id) ? 'Saved' : 'Save Job'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isJobApplied(activeJob.id)}
                    onClick={() => setApplyModalJob(activeJob)}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-500 text-white font-semibold text-xs transition-colors inline-flex items-center gap-1.5"
                  >
                    {isJobApplied(activeJob.id) ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Applied</span>
                      </>
                    ) : (
                      <span>Apply Now</span>
                    )}
                  </button>
                </div>
              </div>

              {/* Match Analysis */}
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-900">
                    Match Breakdown (Sample Fit Score)
                  </span>
                  <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                    {activeJob.matchScore}% Overall Match
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 text-[11px] block">Skills Match</span>
                    <span className="font-semibold text-slate-900">
                      {activeJob.matchBreakdown.skills}%
                    </span>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                      <div
                        className="bg-blue-600 h-full"
                        style={{ width: `${activeJob.matchBreakdown.skills}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Experience Fit</span>
                    <span className="font-semibold text-slate-900">
                      {activeJob.matchBreakdown.experience}%
                    </span>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                      <div
                        className="bg-blue-600 h-full"
                        style={{ width: `${activeJob.matchBreakdown.experience}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Tech Stack</span>
                    <span className="font-semibold text-slate-900">
                      {activeJob.matchBreakdown.techStack}%
                    </span>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                      <div
                        className="bg-blue-600 h-full"
                        style={{ width: `${activeJob.matchBreakdown.techStack}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Role Alignment</span>
                    <span className="font-semibold text-slate-900">
                      {activeJob.matchBreakdown.cultureFit}%
                    </span>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                      <div
                        className="bg-blue-600 h-full"
                        style={{ width: `${activeJob.matchBreakdown.cultureFit}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Compensation & Role Meta */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50">
                  <span className="text-slate-500 block text-[11px]">Salary Range</span>
                  <span className="font-semibold text-slate-900">{activeJob.salaryRange}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50">
                  <span className="text-slate-500 block text-[11px]">Experience Level</span>
                  <span className="font-semibold text-slate-900">{activeJob.experienceLevel}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50">
                  <span className="text-slate-500 block text-[11px]">Posted</span>
                  <span className="font-semibold text-slate-900">
                    {activeJob.postedDate} · {activeJob.applicantCount} applicants
                  </span>
                </div>
              </div>

              {/* Job Description */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Job Description
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">{activeJob.description}</p>
              </div>

              {/* Required Skills Tags */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Key Skills
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {activeJob.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-slate-50 text-slate-800 px-2.5 py-1 rounded-md border border-slate-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Responsibilities */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Responsibilities
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {activeJob.responsibilities.map((resp, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                      <span>{resp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Qualifications */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Qualifications
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {activeJob.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interview Prep Link */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-2 text-xs flex-wrap">
                <span className="text-slate-600">Preparing for interviews for this role?</span>
                <button
                  type="button"
                  onClick={() => navigate('/interview-prep')}
                  className="font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                >
                  <span>Practice Interview Questions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Application Modal */}
      {applyModalJob && (
        <Modal
          isOpen={!!applyModalJob}
          onClose={() => setApplyModalJob(null)}
          title={`Apply to ${applyModalJob.company}`}
          subtitle={applyModalJob.title}
        >
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-slate-800">Selected Resume (Demo):</span>
                <span className="text-blue-700 font-semibold">
                  {resumeData?.atsCompatibilityScore ?? 88} ATS Score
                </span>
              </div>
              <p className="text-slate-600">
                {resumeData?.fileName || 'Alex_Chen_Senior_FullStack_2026.pdf'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Note to Hiring Team (Optional)
              </label>
              <textarea
                rows={3}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                placeholder="Share a brief note about your interest and relevant experience..."
                className="w-full p-2.5 text-xs border border-slate-300 rounded-lg focus:border-blue-600 bg-white text-slate-900"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setApplyModalJob(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Application (Demo)</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
