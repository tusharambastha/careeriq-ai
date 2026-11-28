import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  Search,
  Filter,
  Check,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building,
  GraduationCap,
  MapPin,
  DollarSign,
  ChevronRight,
  Scale,
  X,
  Plus
} from 'lucide-react';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

export const CandidateSearchPage = () => {
  const { candidates, selectedCandidateIds, toggleCandidateForComparison, addToast } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [minExpYears, setMinExpYears] = useState(0);
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);

  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.skills.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesExp = c.experienceYears >= minExpYears;

      return matchesSearch && matchesExp;
    });
  }, [candidates, searchTerm, minExpYears]);

  const selectedCandidates = candidates.filter((c) => selectedCandidateIds.includes(c.id));

  // Formatted data for radar chart comparing candidate scores
  const radarCategories = ['coding', 'architecture', 'communication', 'problemSolving', 'culturalFit'];
  const comparisonRadarData = [
    { subject: 'Coding', ...Object.fromEntries(selectedCandidates.map((c) => [c.id, c.evalScores.coding])) },
    { subject: 'Architecture', ...Object.fromEntries(selectedCandidates.map((c) => [c.id, c.evalScores.architecture])) },
    { subject: 'Communication', ...Object.fromEntries(selectedCandidates.map((c) => [c.id, c.evalScores.communication])) },
    { subject: 'Problem Solving', ...Object.fromEntries(selectedCandidates.map((c) => [c.id, c.evalScores.problemSolving])) },
    { subject: 'Culture Fit', ...Object.fromEntries(selectedCandidates.map((c) => [c.id, c.evalScores.culturalFit])) },
  ];

  const radarColors = ['#4f46e5', '#059669', '#d97706'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Talent Directory & Side-by-Side Comparison
            </h1>
            <Badge variant="indigo" size="sm">AI Evaluation Rubrics</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Browse verified technical profiles and perform multi-dimensional head-to-head comparisons.
          </p>
        </div>

        {selectedCandidates.length > 0 && (
          <button
            onClick={() => setIsComparisonModalOpen(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 shrink-0"
          >
            <Scale className="w-4 h-4" />
            <span>Compare Selected ({selectedCandidates.length} / 3)</span>
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-card flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search candidate name, skills (React, Go, Kafka), or title..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-600 bg-slate-50 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <span className="text-xs text-slate-500 whitespace-nowrap">Min Experience:</span>
          <select
            value={minExpYears}
            onChange={(e) => setMinExpYears(Number(e.target.value))}
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 font-medium text-slate-700"
          >
            <option value={0}>Any Experience</option>
            <option value={5}>5+ Years</option>
            <option value={7}>7+ Years (Lead/Staff)</option>
          </select>
        </div>
      </div>

      {/* Candidate Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCandidates.map((candidate) => {
          const isSelected = selectedCandidateIds.includes(candidate.id);

          return (
            <div
              key={candidate.id}
              className={`bg-white rounded-2xl border p-5 shadow-card transition-all flex flex-col justify-between ${
                isSelected
                  ? 'border-indigo-600 ring-1 ring-indigo-600 bg-indigo-50/10'
                  : 'border-slate-200/90 hover:border-slate-300'
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <img
                      src={candidate.avatar}
                      alt={candidate.name}
                      className="w-12 h-12 rounded-xl object-cover ring-2 ring-slate-100 shrink-0"
                    />
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">{candidate.name}</h3>
                      <p className="text-xs text-slate-500 line-clamp-1">{candidate.title}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {candidate.currentCompany} &bull; {candidate.experienceYears} yrs exp
                      </p>
                    </div>
                  </div>

                  <Badge variant={candidate.matchScore >= 93 ? 'success' : 'indigo'} size="sm">
                    {candidate.matchScore}% Match
                  </Badge>
                </div>

                {/* Salary & Status */}
                <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Target Comp</span>
                    <span className="font-semibold text-slate-900">{candidate.salaryExpectation}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Notice Period</span>
                    <span className="font-semibold text-slate-700">{candidate.noticePeriod}</span>
                  </div>
                </div>

                {/* Skills */}
                <div className="mt-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                    Core Technical Taxonomy
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {candidate.skills.slice(0, 5).map((sk) => (
                      <span
                        key={sk}
                        className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium border border-slate-200/60"
                      >
                        {sk}
                      </span>
                    ))}
                    {candidate.skills.length > 5 && (
                      <span className="text-[10px] text-slate-400 self-center">
                        +{candidate.skills.length - 5} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Evaluation highlights */}
                <div className="mt-3 bg-slate-50 rounded-lg p-2.5 text-[11px] text-slate-600 border border-slate-100 space-y-1">
                  <p><strong>Strengths:</strong> {candidate.strengths}</p>
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => toggleCandidateForComparison(candidate.id)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Check className={`w-3.5 h-3.5 ${isSelected ? 'opacity-100' : 'opacity-0'}`} />
                  <span>{isSelected ? 'Selected' : 'Add to Compare'}</span>
                </button>

                <button
                  onClick={() => {
                    if (!isSelected) toggleCandidateForComparison(candidate.id);
                    setIsComparisonModalOpen(true);
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  View Details &rarr;
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Head-to-Head Comparison Modal */}
      {isComparisonModalOpen && (
        <Modal
          isOpen={isComparisonModalOpen}
          onClose={() => setIsComparisonModalOpen(false)}
          title="Head-to-Head Candidate Evaluation"
          subtitle="Side-by-side technical benchmarks, salary expectations, and AI rubric scores"
          maxWidth="max-w-5xl"
        >
          <div className="space-y-6">
            {/* Candidate Header Cards in Modal */}
            <div className={`grid grid-cols-1 md:grid-cols-${selectedCandidates.length} gap-4`}>
              {selectedCandidates.map((c, idx) => (
                <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 relative">
                  <button
                    onClick={() => toggleCandidateForComparison(c.id)}
                    className="absolute top-2 right-2 p-1 text-slate-400 hover:text-slate-600"
                    title="Remove from comparison"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-center gap-3 mb-2">
                    <img src={c.avatar} alt={c.name} className="w-10 h-10 rounded-xl object-cover" />
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{c.name}</h4>
                      <p className="text-[11px] text-slate-500">{c.currentCompany}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs mt-2 pt-2 border-t border-slate-200/60">
                    <span className="text-slate-500">Match Score:</span>
                    <span className="font-bold text-indigo-600">{c.matchScore}%</span>
                  </div>
                  <div className="flex items-center justify-between text-xs mt-1">
                    <span className="text-slate-500">Target Comp:</span>
                    <span className="font-semibold text-slate-900">{c.salaryExpectation}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Recharts Radar Head-to-Head */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Comparative Rubric Radar (Normalized 0 - 100)
              </h4>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={comparisonRadarData} margin={{ top: 10, right: 30, left: 30, bottom: 10 }}>
                    <PolarGrid stroke="#cbd5e1" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#334155', fontSize: 11 }} />
                    <PolarRadiusAxis stroke="#cbd5e1" domain={[70, 100]} />
                    {selectedCandidates.map((c, i) => (
                      <Radar
                        key={c.id}
                        name={c.name}
                        dataKey={c.id}
                        stroke={radarColors[i % radarColors.length]}
                        fill={radarColors[i % radarColors.length]}
                        fillOpacity={0.25}
                      />
                    ))}
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '8px',
                        color: '#fff',
                        fontSize: '11px',
                        border: 'none'
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-4 mt-2 flex-wrap">
                {selectedCandidates.map((c, i) => (
                  <div key={c.id} className="flex items-center gap-1.5 text-xs">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: radarColors[i % radarColors.length] }}
                    />
                    <span className="font-semibold text-slate-800">{c.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths & Weaknesses Comparison Matrix */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-100 text-slate-700 font-bold">
                  <tr>
                    <th className="p-3 w-1/4">Evaluation Dimension</th>
                    {selectedCandidates.map((c) => (
                      <th key={c.id} className="p-3 w-1/3">{c.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-3 font-semibold text-slate-700 bg-slate-50">Notice Period</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 font-medium text-slate-800">{c.noticePeriod}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700 bg-slate-50">Technical Strengths</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 text-slate-700">{c.strengths}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700 bg-slate-50">Considerations / Gaps</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3 text-slate-600">{c.weaknesses}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700 bg-slate-50">Actions</td>
                    {selectedCandidates.map((c) => (
                      <td key={c.id} className="p-3">
                        <button
                          onClick={() => {
                            addToast(`Invited ${c.name} to Next Interview Loop!`, 'success');
                            setIsComparisonModalOpen(false);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold text-[11px] hover:bg-indigo-700 shadow-xs"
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
