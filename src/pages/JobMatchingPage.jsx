import React, { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Search,
  Filter,
  Briefcase,
  MapPin,
  DollarSign,
  Bookmark,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  SlidersHorizontal,
  Building,
  Check,
  Send,
  X
} from 'lucide-react';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';

export const JobMatchingPage = () => {
  const { jobs, savedJobIds, toggleSaveJob, applyForJob, applications, user } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Selected job id from URL or first job
  const selectedJobId = searchParams.get('selected') || jobs[0]?.id;
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRemote, setSelectedRemote] = useState('all'); // all, remote, hybrid, onsite
  const [minMatch, setMinMatch] = useState(80);
  const [selectedTag, setSelectedTag] = useState('');

  // Apply modal
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [coverNote, setCoverNote] = useState('');

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesRemote =
        selectedRemote === 'all' ||
        job.remoteType.toLowerCase().includes(selectedRemote.toLowerCase());

      const matchesScore = job.matchScore >= minMatch;

      const matchesTag = !selectedTag || job.tags.includes(selectedTag);

      return matchesSearch && matchesRemote && matchesScore && matchesTag;
    });
  }, [jobs, searchTerm, selectedRemote, minMatch, selectedTag]);

  const activeJob = jobs.find((j) => j.id === selectedJobId) || filteredJobs[0] || jobs[0];

  const isJobApplied = (jobId) => {
    return applications.some((app) => app.jobId === jobId && app.stage !== 'saved');
  };

  const handleApplySubmit = (e) => {
    e.preventDefault();
    if (applyModalJob) {
      applyForJob(applyModalJob.id, coverNote);
      setApplyModalJob(null);
      setCoverNote('');
    }
  };

  const allTags = Array.from(new Set(jobs.flatMap((j) => j.tags)));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              AI Job Matching & Openings
            </h1>
            <Badge variant="indigo" size="sm">Semantic Alignment</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Positions ranked by vector distance against your parsed tech stack, seniority, and desired compensation.
          </p>
        </div>

        {/* Quick Filter Counters */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">Showing:</span>
          <span className="font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
            {filteredJobs.length} of {jobs.length} Positions
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-card space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search roles, companies, tech stacks..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-600 bg-slate-50 focus:bg-white"
            />
          </div>

          {/* Work Mode Filter */}
          <div>
            <select
              value={selectedRemote}
              onChange={(e) => setSelectedRemote(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-600 bg-slate-50 font-medium text-slate-700"
            >
              <option value="all">All Work Locations</option>
              <option value="remote">Remote Only</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </div>

          {/* Minimum Match Score */}
          <div className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg bg-slate-50">
            <span className="text-xs text-slate-500 shrink-0">Min Match:</span>
            <input
              type="range"
              min="75"
              max="95"
              step="5"
              value={minMatch}
              onChange={(e) => setMinMatch(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <span className="text-xs font-bold text-indigo-600 shrink-0">{minMatch}%+</span>
          </div>

          {/* Clear Filters */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedRemote('all');
                setMinMatch(80);
                setSelectedTag('');
              }}
              className="w-full px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-center"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Tag pills */}
        <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-400 text-[11px] font-medium mr-1">Filter by Stack:</span>
          {allTags.slice(0, 8).map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                selectedTag === tag
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tag}
            </button>
          ))}
          {selectedTag && (
            <button
              onClick={() => setSelectedTag('')}
              className="text-[11px] text-rose-600 font-medium hover:underline ml-1"
            >
              Clear tag
            </button>
          )}
        </div>
      </div>

      {/* Main Split Layout: Job List & Detailed View */}
      {filteredJobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No job openings match your filters"
          description="Try reducing the minimum match score or clearing your search term to see more positions."
          actionLabel="Reset All Filters"
          onAction={() => {
            setSearchTerm('');
            setSelectedRemote('all');
            setMinMatch(80);
            setSelectedTag('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Job List (5 cols on desktop) */}
          <div className="lg:col-span-5 space-y-3">
            {filteredJobs.map((job) => {
              const isSelected = activeJob?.id === job.id;
              const isSaved = savedJobIds.includes(job.id);
              const applied = isJobApplied(job.id);

              return (
                <div
                  key={job.id}
                  onClick={() => setSearchParams({ selected: job.id })}
                  className={`bg-white rounded-xl border p-4 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-indigo-600 ring-1 ring-indigo-600 shadow-md'
                      : 'border-slate-200/90 hover:border-slate-300 shadow-card'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <img
                        src={job.companyLogo}
                        alt={job.company}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">{job.title}</h3>
                        <p className="text-xs font-medium text-slate-600 mt-0.5">{job.company}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSaveJob(job.id);
                      }}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        isSaved
                          ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
                          : 'border-slate-200 text-slate-400 hover:text-slate-600'
                      }`}
                      title={isSaved ? 'Saved' : 'Save job'}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-indigo-600' : ''}`} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">{job.salaryRange}</span>
                    <Badge variant={job.matchScore >= 92 ? 'success' : 'indigo'} size="sm">
                      {job.matchScore}% Match
                    </Badge>
                  </div>

                  <div className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-500 flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {job.location} ({job.remoteType})
                    </span>
                    <span>&bull;</span>
                    <span>{job.experienceLevel}</span>
                  </div>

                  {applied && (
                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
                      <Check className="w-3.5 h-3.5" />
                      <span>Application submitted</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Job Details Pane (7 cols on desktop) */}
          {activeJob && (
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card space-y-6 sticky top-24">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div className="flex items-start gap-3.5">
                  <img
                    src={activeJob.companyLogo}
                    alt={activeJob.company}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{activeJob.title}</h2>
                    <div className="flex items-center gap-2 text-xs text-slate-600 mt-1 flex-wrap">
                      <span className="font-semibold text-slate-800">{activeJob.company}</span>
                      <span>&bull;</span>
                      <span>{activeJob.location}</span>
                      <span>&bull;</span>
                      <span className="text-indigo-600 font-medium">{activeJob.remoteType}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleSaveJob(activeJob.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                      savedJobIds.includes(activeJob.id)
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${savedJobIds.includes(activeJob.id) ? 'fill-indigo-600' : ''}`} />
                    <span>{savedJobIds.includes(activeJob.id) ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    disabled={isJobApplied(activeJob.id)}
                    onClick={() => setApplyModalJob(activeJob)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    {isJobApplied(activeJob.id) ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Applied</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Apply with AI Resume</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Match Score Diagnostic Breakdown */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-800">AI Compatibility Breakdown</span>
                  <Badge variant="success" size="sm">{activeJob.matchScore}% Overall Fit</Badge>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 text-[11px] block">Skills Match</span>
                    <span className="font-bold text-slate-900">{activeJob.matchBreakdown.skills}%</span>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                      <div className="bg-indigo-600 h-full" style={{ width: `${activeJob.matchBreakdown.skills}%` }} />
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Seniority Fit</span>
                    <span className="font-bold text-slate-900">{activeJob.matchBreakdown.experience}%</span>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                      <div className="bg-indigo-600 h-full" style={{ width: `${activeJob.matchBreakdown.experience}%` }} />
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Tech Stack Overlap</span>
                    <span className="font-bold text-slate-900">{activeJob.matchBreakdown.techStack}%</span>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                      <div className="bg-indigo-600 h-full" style={{ width: `${activeJob.matchBreakdown.techStack}%` }} />
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Culture & Velocity</span>
                    <span className="font-bold text-slate-900">{activeJob.matchBreakdown.cultureFit}%</span>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                      <div className="bg-indigo-600 h-full" style={{ width: `${activeJob.matchBreakdown.cultureFit}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Compensation & Meta */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg border border-slate-100 bg-white">
                  <span className="text-slate-400 block text-[11px]">Base Salary Range</span>
                  <span className="font-bold text-slate-900">{activeJob.salaryRange}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-100 bg-white">
                  <span className="text-slate-400 block text-[11px]">Equity Grant</span>
                  <span className="font-bold text-slate-900">{activeJob.equity || 'Competitive'}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-100 bg-white">
                  <span className="text-slate-400 block text-[11px]">Applicants</span>
                  <span className="font-bold text-slate-900">{activeJob.applicantCount} candidates</span>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Role Overview
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed">{activeJob.description}</p>
              </div>

              {/* Responsibilities */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Key Responsibilities
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {activeJob.responsibilities.map((resp, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                      <span>{resp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Requirements */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Qualifications & Skills
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {activeJob.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action drill shortcut */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Preparing for this specific interview?</span>
                <button
                  onClick={() => navigate('/interview-prep')}
                  className="font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                  <span>Practice Role Questions</span>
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
          subtitle={`Position: ${applyModalJob.title}`}
        >
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-slate-800">Attaching Resume:</span>
                <span className="text-indigo-600 font-bold">89 ATS Score</span>
              </div>
              <p className="text-slate-500">Alex_Chen_Senior_FullStack_2026.pdf (Verified machine format)</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Personalized Note to Hiring Manager (Optional)
              </label>
              <textarea
                rows={3}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                placeholder="Share your interest in their platform, distributed cache architecture, or recent work..."
                className="w-full p-2.5 text-xs border border-slate-300 rounded-lg focus:border-indigo-600 bg-white"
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
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit 1-Click Application</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
