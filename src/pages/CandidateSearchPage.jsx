import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { PageHeader, ProgressBar, StatusNotice } from '../components/ui/DesignSystem';
import {
  Users,
  Search,
  Check,
  MapPin,
  GraduationCap,
  Scale,
  X,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';

export const CandidateSearchPage = () => {
  const {
    candidates,
    selectedCandidateIds,
    toggleCandidateForComparison,
    addToast,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [minExpYears, setMinExpYears] = useState(0);
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);

  const uniqueLocations = useMemo(
    () => Array.from(new Set(candidates.map((c) => c.location))),
    [candidates]
  );

  const filteredCandidates = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = candidates.filter((c) => {
      const matchesSearch =
        !query ||
        c.name.toLowerCase().includes(query) ||
        c.title.toLowerCase().includes(query) ||
        c.currentCompany.toLowerCase().includes(query) ||
        c.location.toLowerCase().includes(query) ||
        c.education.toLowerCase().includes(query) ||
        c.skills.some((s) => s.toLowerCase().includes(query));

      const matchesExp = c.experienceYears >= minExpYears;
      const matchesLocation =
        selectedLocation === 'all' || c.location === selectedLocation;

      return matchesSearch && matchesExp && matchesLocation;
    });

    if (sortBy === 'match') {
      return [...filtered].sort((a, b) => b.matchScore - a.matchScore);
    }
    if (sortBy === 'experience') {
      return [...filtered].sort((a, b) => b.experienceYears - a.experienceYears);
    }
    return filtered;
  }, [candidates, searchTerm, minExpYears, selectedLocation, sortBy]);

  const selectedCandidates = candidates.filter((c) =>
    selectedCandidateIds.includes(c.id)
  );

  const handleResetFilters = () => {
    setSearchTerm('');
    setMinExpYears(0);
    setSelectedLocation('all');
    setSortBy('default');
  };

  const modalHeaderGridClass =
    selectedCandidates.length === 1
      ? 'grid-cols-1'
      : selectedCandidates.length === 2
        ? 'grid-cols-1 md:grid-cols-2'
        : 'grid-cols-1 md:grid-cols-3';

  const evalDimensions = [
    { key: 'coding', label: 'Coding' },
    { key: 'architecture', label: 'Architecture' },
    { key: 'communication', label: 'Communication' },
    { key: 'problemSolving', label: 'Problem Solving' },
    { key: 'culturalFit', label: 'Culture Fit' },
  ];

  return (
    <div className="space-y-7">
      <StatusNotice tone="warning" title="Sample Candidate Directory (No Database Persistence)">
        Candidate profiles, rubric dimensions, and side-by-side comparison selections shown below come from frontend mock data for demonstration preview only and are not persisted to PostgreSQL.
      </StatusNotice>

      {/* 1. Header */}
      <PageHeader
        tinted
        breadcrumbs={[
          { label: 'Recruiter Hub', to: '/recruiter-dashboard' },
          { label: 'Candidate Search' },
        ]}
        badge="Sample Demo · Talent Directory"
        badgeTone="amber"
        title="Candidate Search & Comparison"
        subtitle="Filter candidate profiles by skills, experience, or location and compare up to three profiles side by side."
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 bg-white dark:bg-[#0F1629] border border-slate-200 dark:border-slate-800 px-3.5 py-2 rounded-xl shadow-sm">
              Selected: <strong className="text-slate-900 dark:text-white">{selectedCandidates.length} / 3</strong>
            </span>

            {selectedCandidates.length > 0 && (
              <button
                type="button"
                onClick={() => setIsComparisonModalOpen(true)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition-colors inline-flex items-center gap-1.5 shadow-sm"
              >
                <Scale className="w-4 h-4" />
                <span>Compare Selected ({selectedCandidates.length})</span>
              </button>
            )}
          </div>
        }
      />

      {/* 2. Search & Filters */}
      <section aria-label="Search and Filter Candidates" className="ciq-card p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, role, skills, school..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 bg-slate-50 dark:bg-[#090D18] focus:bg-white dark:focus:bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:text-slate-400"
            />
          </div>

          <div>
            <select
              aria-label="Filter by minimum experience"
              value={minExpYears}
              onChange={(e) => setMinExpYears(Number(e.target.value))}
              className="ciq-select"
            >
              <option value={0}>Any Experience</option>
              <option value={5}>5+ Years</option>
              <option value={7}>7+ Years (Lead / Staff)</option>
            </select>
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
              aria-label="Sort candidates"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="ciq-select"
            >
              <option value="default">Sort: Featured</option>
              <option value="match">Sort: Highest Match</option>
              <option value="experience">Sort: Most Experience</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-slate-800/80 text-xs">
          <span className="text-slate-600 dark:text-slate-400">
            Showing <strong className="text-slate-900 dark:text-white">{filteredCandidates.length}</strong> of{' '}
            <strong className="text-slate-900 dark:text-white">{candidates.length}</strong> candidates
          </span>

          {(searchTerm || minExpYears > 0 || selectedLocation !== 'all' || sortBy !== 'default') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
            >
              Clear Filters
            </button>
          )}
        </div>
      </section>

      {/* 3. Candidate Grid */}
      {filteredCandidates.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No candidates match your search"
          description="Try adjusting your search query, experience level, or location filter."
          actionLabel="Clear Filters"
          onAction={handleResetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCandidates.map((candidate) => {
            const isSelected = selectedCandidateIds.includes(candidate.id);

            return (
              <div
                key={candidate.id}
                className={`bg-white dark:bg-[#0F1629] rounded-2xl border p-5 transition-all flex flex-col justify-between shadow-card ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-500/10 shadow-card-hover'
                    : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <img
                        src={candidate.avatar}
                        alt={candidate.name}
                        className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                      />
                      <div className="min-w-0">
                        <h2 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {candidate.name}
                        </h2>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">{candidate.title}</p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          {candidate.currentCompany} &middot; {candidate.experienceYears} yrs exp
                        </p>
                      </div>
                    </div>

                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 shrink-0">
                      {candidate.matchScore}% Match
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 pt-2.5 border-t border-slate-200/80 dark:border-slate-800/80">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 shrink-0" />
                      <span className="truncate">{candidate.location}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 shrink-0" />
                      <span className="truncate">{candidate.education}</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2.5 border-t border-slate-200/80 dark:border-slate-800/80">
                    <div>
                      <span className="text-slate-600 dark:text-slate-400 text-[11px] block">Target Comp</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {candidate.salaryExpectation}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400 text-[11px] block">Notice Period</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{candidate.noticePeriod}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block mb-1.5">
                      Skills
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {candidate.skills.slice(0, 5).map((sk) => (
                        <span
                          key={sk}
                          className="text-[11px] font-medium bg-slate-50 dark:bg-[#090D18] text-slate-700 dark:text-slate-300 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-800/90"
                        >
                          {sk}
                        </span>
                      ))}
                      {candidate.skills.length > 5 && (
                        <span className="text-[11px] text-slate-600 dark:text-slate-400 self-center">
                          +{candidate.skills.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-[#090D18] rounded-xl p-3 text-xs text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800/90">
                    <strong className="text-slate-800 dark:text-slate-200">Summary:</strong> {candidate.strengths}
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleCandidateForComparison(candidate.id)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition-colors inline-flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-50 dark:bg-[#090D18] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    <span>{isSelected ? 'Selected' : 'Compare Candidate'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isSelected) toggleCandidateForComparison(candidate.id);
                      setIsComparisonModalOpen(true);
                    }}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                  >
                    View &amp; Compare
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Comparison Modal */}
      {isComparisonModalOpen && (
        <Modal
          isOpen={isComparisonModalOpen}
          onClose={() => setIsComparisonModalOpen(false)}
          title="Candidate Comparison"
          subtitle="Side-by-side comparison of selected candidates (sample evaluation scores)"
          maxWidth="max-w-5xl"
        >
          <div className="space-y-5">
            <div className={`grid ${modalHeaderGridClass} gap-3`}>
              {selectedCandidates.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D18] relative"
                >
                  <button
                    type="button"
                    onClick={() => toggleCandidateForComparison(c.id)}
                    className="absolute top-2.5 right-2.5 p-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-800 dark:text-slate-200 rounded-lg"
                    title="Remove from comparison"
                    aria-label={`Remove ${c.name} from comparison`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-3 mb-2.5 pr-6">
                    <img
                      src={c.avatar}
                      alt={c.name}
                      className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">{c.name}</h4>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">{c.currentCompany}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-400">Match Score</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{c.matchScore}%</span>
                  </div>
                  <div className="flex items-center justify-between text-xs mt-1">
                    <span className="text-slate-600 dark:text-slate-400">Target Comp</span>
                    <span className="font-bold text-slate-900 dark:text-white">{c.salaryExpectation}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-[#090D18] border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                    <th className="p-3 w-1/4">Dimension</th>
                    {selectedCandidates.map((c) => (
                      <th key={c.id} className="p-3">
                        {c.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {evalDimensions.map((dim) => (
                    <tr key={dim.key}>
                      <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/80 dark:bg-[#090D18]/80">
                        {dim.label}
                      </td>
                      {selectedCandidates.map((c) => {
                        const val = c.evalScores?.[dim.key] ?? 0;
                        return (
                          <td key={c.id} className="p-3">
                            <div className="flex items-center gap-2">
                              <div className="w-20">
                                <ProgressBar value={val} tone="violet" height="h-1.5" />
                              </div>
                              <span className="font-bold text-slate-900 dark:text-white">{val}</span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr>
                    <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/80 dark:bg-[#090D18]/80">Location</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 text-slate-700 dark:text-slate-300">
                        {c.location}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/80 dark:bg-[#090D18]/80">Education</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 text-slate-700 dark:text-slate-300">
                        {c.education}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/80 dark:bg-[#090D18]/80">
                      Notice Period
                    </td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 font-semibold text-slate-800 dark:text-slate-200">
                        {c.noticePeriod}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/80 dark:bg-[#090D18]/80">Strengths</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 text-slate-700 dark:text-slate-300">
                        {c.strengths}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/80 dark:bg-[#090D18]/80">
                      Considerations
                    </td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 text-slate-600 dark:text-slate-400">
                        {c.weaknesses}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/80 dark:bg-[#090D18]/80">Actions</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3">
                        <button
                          type="button"
                          onClick={() => {
                            addToast(`Invited ${c.name} to Next Interview Loop!`, 'success');
                            setIsComparisonModalOpen(false);
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[11px] transition-colors"
                        >
                          Schedule Loop
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
