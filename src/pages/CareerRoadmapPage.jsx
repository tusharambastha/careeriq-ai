import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Compass,
  CheckCircle2,
  Lock,
  ArrowRight,
  TrendingUp,
  DollarSign,
  GraduationCap,
  Sparkles,
  Award,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Calendar
} from 'lucide-react';
import { Badge } from '../components/Badge';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

export const CareerRoadmapPage = () => {
  const { roadmap, addToast } = useApp();
  const [phases, setPhases] = useState(roadmap.phases);
  const [expandedPhaseId, setExpandedPhaseId] = useState('ph-02');

  const togglePhaseComplete = (id) => {
    setPhases((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const isDone = p.status === 'completed';
          const nextStatus = isDone ? 'in-progress' : 'completed';
          const nextProg = isDone ? 50 : 100;
          addToast(`Milestone updated to ${nextStatus.toUpperCase()}`, 'info');
          return { ...p, status: nextStatus, progress: nextProg };
        }
        return p;
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Staff Engineer Career Roadmap
            </h1>
            <Badge variant="indigo" size="sm">Milestone Intelligence</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Personalized competency trajectory from Senior Engineer to Staff Platform & AI Architect based on 2,400+ tech promotions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block font-medium">Estimated Timeframe</span>
            <span className="text-xs font-bold text-slate-900">{roadmap.estimatedTimeToAchieve}</span>
          </div>
        </div>
      </div>

      {/* Target Role & Salary Elevation Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Current Role */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Current Baseline Role
            </span>
            <h3 className="font-bold text-sm text-slate-900">{roadmap.currentRole}</h3>
            <div className="mt-2 text-xs text-slate-600 flex items-center justify-between">
              <span>Median Base:</span>
              <span className="font-bold text-slate-900">{roadmap.currentSalaryMedian}</span>
            </div>
          </div>

          {/* Elevation Indicator */}
          <div className="text-center flex flex-col items-center justify-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold mb-2">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
              <span>+45% Total Comp Potential</span>
            </div>
            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden max-w-xs">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${roadmap.overallReadinessScore}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-slate-600 mt-1.5">
              Overall Staff Readiness: {roadmap.overallReadinessScore}%
            </span>
          </div>

          {/* Target Role */}
          <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block mb-1">
              Target Staff Horizon
            </span>
            <h3 className="font-bold text-sm text-slate-900">{roadmap.targetRole}</h3>
            <div className="mt-2 text-xs text-slate-600 flex items-center justify-between">
              <span>Target Median Comp:</span>
              <span className="font-bold text-emerald-600 text-sm">{roadmap.targetSalaryMedian}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Salary Progression Projection Chart */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Compensation Growth & Equity Trajectory</h3>
            <p className="text-xs text-slate-500">Historical earnings vs modeled Staff/Principal bands</p>
          </div>
          <Badge variant="indigo" size="sm">Modeled via Levels.fyi Data</Badge>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={roadmap.salaryProgressionData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorBase" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="year" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => `$${v / 1000}k`}
              />
              <Tooltip
                formatter={(val) => [`$${val.toLocaleString()}`, 'Compensation']}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '8px',
                  border: 'none',
                  color: '#fff',
                  fontSize: '11px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Area
                type="monotone"
                dataKey="totalComp"
                name="Total Comp (Base + Equity)"
                stroke="#4f46e5"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorTotal)"
              />
              <Area
                type="monotone"
                dataKey="base"
                name="Base Salary"
                stroke="#059669"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorBase)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4-Phase Step-by-Step Milestones */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Sequential Architectural Milestones</h3>
          <span className="text-xs text-slate-500">Click to expand details</span>
        </div>

        <div className="space-y-3">
          {phases.map((ph) => {
            const isExpanded = expandedPhaseId === ph.id;
            const isCompleted = ph.status === 'completed';
            const isInProgress = ph.status === 'in-progress';
            const isLocked = ph.status === 'locked';

            return (
              <div
                key={ph.id}
                className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                  isExpanded ? 'border-indigo-600 shadow-card' : 'border-slate-200/90 shadow-card hover:border-slate-300'
                }`}
              >
                <div
                  onClick={() => setExpandedPhaseId(isExpanded ? null : ph.id)}
                  className="p-5 flex items-start sm:items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
                        isCompleted
                          ? 'bg-emerald-100 text-emerald-800'
                          : isInProgress
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : ph.number}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-bold text-slate-900">{ph.title}</h4>
                        <Badge
                          variant={
                            isCompleted ? 'success' : isInProgress ? 'indigo' : isLocked ? 'default' : 'warning'
                          }
                          size="sm"
                        >
                          {ph.duration}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{ph.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="hidden sm:block text-right">
                      <span className="text-xs font-bold text-slate-800">{ph.progress}%</span>
                      <div className="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                        <div
                          className={`h-full ${isCompleted ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                          style={{ width: `${ph.progress}%` }}
                        />
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-100 bg-slate-50/50 space-y-4 text-xs">
                    <p className="text-slate-700 leading-relaxed">{ph.description}</p>

                    <div>
                      <span className="font-bold text-slate-800 block mb-1.5">Acquired Skills & Tools:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {ph.skillsGained.map((sk) => (
                          <span
                            key={sk}
                            className="bg-white border border-slate-200 px-2.5 py-1 rounded-md text-slate-700 font-medium text-[11px]"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    {ph.verifiedCredentials && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-900 font-medium">
                        <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{ph.verifiedCredentials}</span>
                      </div>
                    )}

                    {ph.recommendedCourses && (
                      <div>
                        <span className="font-bold text-slate-800 block mb-2">High-ROI Recommended Courses:</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {ph.recommendedCourses.map((c, idx) => (
                            <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl">
                              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                                <span>{c.provider}</span>
                                <span>{c.hours} hours &bull; &star; {c.rating}</span>
                              </div>
                              <p className="font-bold text-slate-900 text-xs">{c.title}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-2 flex items-center justify-end">
                      <button
                        onClick={() => togglePhaseComplete(ph.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          isCompleted
                            ? 'bg-slate-100 text-slate-600 border-slate-200'
                            : 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
                        }`}
                      >
                        {isCompleted ? 'Mark as In Progress' : 'Simulate Phase Completion'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
