import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  Search,
  Check,
  MapPin,
  GraduationCap,
  Scale,
  X
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';

export const CandidateSearchPage = () => {
  const {
    candidates,
    selectedCandidateIds,
    toggleCandidateForComparison,
    addToast
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [minExpYears, setMinExpYears] = useState(0);
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'match' | 'experience'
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
    { key: 'culturalFit', label: 'Culture Fit' }
  ];

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Candidate Search
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Search candidate profiles, filter by experience or location, and compare candidates side by side.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap shrink-0">
          <span className="text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
            Selected: <strong className="text-slate-900">{selectedCandidates.length} / 3</strong>
          </span>

          {selectedCandidates.length > 0 && (
            <button
              type="button"
              onClick={() => setIsComparisonModalOpen(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition-colors inline-flex items-center gap-1.5"
            >
              <Scale className="w-4 h-4" />
              <span>Compare Selected ({selectedCandidates.length})</span>
            </button>
          )}
        </div>
      </section>

      {/* 2 & 3. Search & Filters */}
      <section
        aria-label="Search and Filter Candidates"
        className="bg-white rounded-xl border border-slate-200 p-4 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, role, skills, school..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 focus:bg-white text-slate-900"
            />
          </div>

          <div>
            <select
              aria-label="Filter by minimum experience"
              value={minExpYears}
              onChange={(e) => setMinExpYears(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 font-medium text-slate-700"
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

          <div>
            <select
              aria-label="Sort candidates"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 font-medium text-slate-700"
            >
              <option value="default">Sort: Featured</option>
              <option value="match">Sort: Highest Match</option>
              <option value="experience">Sort: Most Experience</option>
            </select>
          </div>
        </div>

        {/* 4. Results Count Bar */}
        <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 text-xs">
          <span className="text-slate-600">
            Showing <strong className="text-slate-900">{filteredCandidates.length}</strong> of{' '}
            <strong className="text-slate-900">{candidates.length}</strong> candidates
          </span>

          {(searchTerm || minExpYears > 0 || selectedLocation !== 'all' || sortBy !== 'default') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-blue-600 hover:underline font-medium"
            >
              Clear Filters
            </button>
          )}
        </div>
      </section>

      {/* 5 & 8. Candidate Grid or Empty State */}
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
                className={`bg-white rounded-xl border p-5 transition-colors flex flex-col justify-between ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/15'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-3.5">
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <img
                        src={candidate.avatar}
                        alt={candidate.name}
                        className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <h2 className="font-semibold text-sm text-slate-900 truncate">
                          {candidate.name}
                        </h2>
                        <p className="text-xs text-slate-600 line-clamp-1">
                          {candidate.title}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {candidate.currentCompany} · {candidate.experienceYears} yrs exp
                        </p>
                      </div>
                    </div>

                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                      {candidate.matchScore}% Match
                    </span>
                  </div>

                  {/* Location & Education */}
                  <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{candidate.location}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{candidate.education}</span>
                    </p>
                  </div>

                  {/* Comp & Notice */}
                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-slate-500 text-[11px] block">Target Comp</span>
                      <span className="font-semibold text-slate-900">
                        {candidate.salaryExpectation}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[11px] block">Notice Period</span>
                      <span className="font-medium text-slate-800">{candidate.noticePeriod}</span>
                    </div>
                  </div>

                  {/* Skills */}
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">
                      Skills
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {candidate.skills.slice(0, 5).map((sk) => (
                        <span
                          key={sk}
                          className="text-[11px] bg-slate-50 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
                        >
                          {sk}
                        </span>
                      ))}
                      {candidate.skills.length > 5 && (
                        <span className="text-[11px] text-slate-500 self-center">
                          +{candidate.skills.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Strengths */}
                  <div className="bg-slate-50 rounded-lg p-2.5 text-xs text-slate-600 border border-slate-200/80">
                    <strong className="text-slate-800">Summary:</strong> {candidate.strengths}
                  </div>
                </div>

                {/* 6. Card Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleCandidateForComparison(candidate.id)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors inline-flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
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
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    View & Compare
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
            {/* Selected Candidate Cards */}
            <div className={`grid ${modalHeaderGridClass} gap-3`}>
              {selectedCandidates.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50 relative"
                >
                  <button
                    type="button"
                    onClick={() => toggleCandidateForComparison(c.id)}
                    className="absolute top-2.5 right-2.5 p-1 text-slate-400 hover:text-slate-700 rounded"
                    title="Remove from comparison"
                    aria-label={`Remove ${c.name} from comparison`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-3 mb-2.5 pr-6">
                    <img
                      src={c.avatar}
                      alt={c.name}
                      className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-semibold text-sm text-slate-900 truncate">{c.name}</h4>
                      <p className="text-[11px] text-slate-500 truncate">{c.currentCompany}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200">
                    <span className="text-slate-500">Match Score</span>
                    <span className="font-semibold text-blue-700">{c.matchScore}%</span>
                  </div>
                  <div className="flex items-center justify-between text-xs mt-1">
                    <span className="text-slate-500">Target Comp</span>
                    <span className="font-semibold text-slate-900">{c.salaryExpectation}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Evaluation Scores Matrix */}
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                    <th className="p-3 w-1/4">Dimension</th>
                    {selectedCandidates.map((c) => (
                      <th key={c.id} className="p-3">
                        {c.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {evalDimensions.map((dim) => (
                    <tr key={dim.key}>
                      <td className="p-3 font-medium text-slate-700 bg-slate-50/50">
                        {dim.label}
                      </td>
                      {selectedCandidates.map((c) => {
                        const val = c.evalScores?.[dim.key] ?? 0;
                        return (
                          <td key={c.id} className="p-3">
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-blue-600"
                                  style={{ width: `${val}%` }}
                                />
                              </div>
                              <span className="font-semibold text-slate-900">{val}</span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr>
                    <td className="p-3 font-medium text-slate-700 bg-slate-50/50">Location</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 text-slate-700">
                        {c.location}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-slate-700 bg-slate-50/50">Education</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 text-slate-700">
                        {c.education}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-slate-700 bg-slate-50/50">Notice Period</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 font-medium text-slate-800">
                        {c.noticePeriod}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-slate-700 bg-slate-50/50">Strengths</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 text-slate-700">
                        {c.strengths}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-slate-700 bg-slate-50/50">
                      Considerations
                    </td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 text-slate-600">
                        {c.weaknesses}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-slate-700 bg-slate-50/50">Actions</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3">
                        <button
                          type="button"
                          onClick={() => {
                            addToast(
                              `Invited ${c.name} to Next Interview Loop!`,
                              'success'
                            );
                            setIsComparisonModalOpen(false);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[11px] transition-colors"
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
