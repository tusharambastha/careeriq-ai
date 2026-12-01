import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  CheckCircle2,
  Lock,
  ArrowRight,
  Award,
  ChevronDown,
  ChevronUp,
  BookOpen,
  FileText,
  MessageSquare,
  Briefcase
} from 'lucide-react';

export const CareerRoadmapPage = () => {
  const { roadmap, addToast } = useApp();
  const [phases, setPhases] = useState(roadmap.phases);
  const [expandedPhaseId, setExpandedPhaseId] = useState(
    roadmap.phases.find((p) => p.status === 'in-progress')?.id || roadmap.phases[0]?.id
  );

  const completedCount = phases.filter((p) => p.status === 'completed').length;
  const overallProgress =
    phases.length > 0
      ? Math.round(phases.reduce((sum, p) => sum + p.progress, 0) / phases.length)
      : 0;

  const activePhase =
    phases.find((p) => p.status === 'in-progress') ||
    phases.find((p) => p.status !== 'completed') ||
    null;

  const nextMilestone = phases.find(
    (p) => p.id !== activePhase?.id && p.status !== 'completed'
  );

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

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return {
          label: 'Completed',
          classes: 'bg-emerald-50 text-emerald-700 border-emerald-200'
        };
      case 'in-progress':
        return {
          label: 'In Progress',
          classes: 'bg-blue-50 text-blue-700 border-blue-200'
        };
      case 'upcoming':
        return {
          label: 'Upcoming',
          classes: 'bg-slate-100 text-slate-700 border-slate-200'
        };
      default:
        return {
          label: 'Locked',
          classes: 'bg-slate-100 text-slate-500 border-slate-200'
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Career Roadmap
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Structured skill progression from {roadmap.currentRole} to {roadmap.targetRole}.
          </p>
        </div>

        <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 shrink-0 self-start md:self-auto">
          <span className="text-slate-500 block">Estimated Timeframe</span>
          <span className="font-semibold text-slate-900">{roadmap.estimatedTimeToAchieve}</span>
        </div>
      </section>

      {/* 2. Overall Progress */}
      <section
        aria-label="Overall Progress"
        className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-5 border-b border-slate-200">
          <div>
            <span className="text-xs text-slate-500 block">Readiness Score</span>
            <span className="text-2xl font-bold text-slate-900 mt-0.5 block">
              {roadmap.overallReadinessScore}%
            </span>
          </div>

          <div>
            <span className="text-xs text-slate-500 block">Roadmap Progress</span>
            <span className="text-2xl font-bold text-blue-700 mt-0.5 block">
              {overallProgress}%
            </span>
          </div>

          <div>
            <span className="text-xs text-slate-500 block">Completed Milestones</span>
            <span className="text-2xl font-bold text-slate-900 mt-0.5 block">
              {completedCount} / {phases.length}
            </span>
          </div>

          <div>
            <span className="text-xs text-slate-500 block">Target Compensation</span>
            <span className="text-lg font-bold text-slate-900 mt-1 block">
              {roadmap.currentSalaryMedian} → {roadmap.targetSalaryMedian}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">Overall Milestone Completion</span>
            <span className="font-semibold text-slate-900">{overallProgress}%</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block text-[11px]">Current Active Phase</span>
            <span className="font-semibold text-slate-900 mt-0.5 block">
              {activePhase ? `${activePhase.number}. ${activePhase.title}` : 'All phases completed'}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block text-[11px]">Next Milestone</span>
            <span className="font-semibold text-slate-900 mt-0.5 block">
              {nextMilestone
                ? `${nextMilestone.number}. ${nextMilestone.title}`
                : 'Target milestones complete'}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Current Learning Focus */}
      {activePhase && (
        <section
          aria-label="Current Learning Focus"
          className="bg-white rounded-xl border border-slate-200 border-l-4 border-l-blue-600 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                Current Learning Focus · Phase {activePhase.number}
              </span>
              <h2 className="text-base font-bold text-slate-900 mt-0.5">
                {activePhase.title}
              </h2>
              <p className="text-xs text-slate-600 mt-1">{activePhase.description}</p>
            </div>

            <button
              type="button"
              onClick={() => togglePhaseComplete(activePhase.id)}
              className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors shrink-0 self-start sm:self-center"
            >
              Mark Phase Complete
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">{activePhase.duration}</span>
              <span className="font-semibold text-blue-700">{activePhase.progress}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: `${activePhase.progress}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {activePhase.skillsGained.map((skill) => (
              <span
                key={skill}
                className="text-xs bg-slate-50 border border-slate-200 text-slate-800 px-2.5 py-1 rounded-md"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* 4. Roadmap Phases */}
      <section aria-label="Roadmap Phases" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Roadmap Phases</h2>
          <span className="text-xs text-slate-500">Select a phase to view details</span>
        </div>

        <div className="space-y-3">
          {phases.map((ph) => {
            const isExpanded = expandedPhaseId === ph.id;
            const isCompleted = ph.status === 'completed';
            const isInProgress = ph.status === 'in-progress';
            const isLocked = ph.status === 'locked';
            const badge = getStatusBadge(ph.status);

            return (
              <div
                key={ph.id}
                className={`bg-white rounded-xl border overflow-hidden transition-colors ${
                  isExpanded ? 'border-blue-600' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedPhaseId(isExpanded ? null : ph.id)}
                  className="w-full text-left p-4 sm:p-5 flex items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center font-semibold text-xs shrink-0 border ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : isInProgress
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 text-slate-500 border-slate-200'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : isLocked ? (
                        <Lock className="w-4 h-4 text-slate-400" />
                      ) : (
                        ph.number
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold text-slate-900">{ph.title}</h3>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${badge.classes}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {ph.duration} · {ph.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:block text-right">
                      <span className="text-xs font-semibold text-slate-800">{ph.progress}%</span>
                      <div className="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                        <div
                          className={`h-full ${isCompleted ? 'bg-emerald-600' : 'bg-blue-600'}`}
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
                </button>

                {isExpanded && (
                  <div className="px-4 sm:px-5 pb-5 pt-4 border-t border-slate-100 bg-slate-50/50 space-y-4 text-xs">
                    <p className="text-slate-700 leading-relaxed">{ph.description}</p>

                    <div>
                      <span className="font-semibold text-slate-800 block mb-1.5">
                        Skills & Topics Included
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {ph.skillsGained.map((sk) => (
                          <span
                            key={sk}
                            className="bg-white border border-slate-200 px-2.5 py-1 rounded-md text-slate-700 text-xs"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    {ph.verifiedCredentials && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 text-emerald-800 font-medium">
                        <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{ph.verifiedCredentials}</span>
                      </div>
                    )}

                    {ph.recommendedCourses && (
                      <div>
                        <span className="font-semibold text-slate-800 block mb-2">
                          Recommended Resources
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {ph.recommendedCourses.map((c, idx) => (
                            <div
                              key={idx}
                              className="p-3 bg-white border border-slate-200 rounded-lg"
                            >
                              <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                                <span className="inline-flex items-center gap-1">
                                  <BookOpen className="w-3 h-3 text-blue-600" />
                                  {c.provider}
                                </span>
                                <span>
                                  {c.hours} hrs · ★ {c.rating}
                                </span>
                              </div>
                              <p className="font-semibold text-slate-900 text-xs">{c.title}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-2 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => togglePhaseComplete(ph.id)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          isCompleted
                            ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            : 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                        }`}
                      >
                        {isCompleted ? 'Mark as In Progress' : 'Mark Phase Complete'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Skill Gap Recommendations */}
      {roadmap.skillGaps && roadmap.skillGaps.length > 0 && (
        <section
          aria-label="Skill Recommendations"
          className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4"
        >
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Recommended Skill Focus Areas
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Current proficiency compared with target expectations for {roadmap.targetRole}.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {roadmap.skillGaps.map((gap) => (
              <div
                key={gap.skill}
                className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900">{gap.skill}</span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                    {gap.importance} Priority
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-600">
                  <span>Current: {gap.current}%</span>
                  <span>Target: {gap.required}%</span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{ width: `${Math.min(100, Math.round((gap.current / gap.required) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Next Actions */}
      <section
        aria-label="Next Actions"
        className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Continue Your Preparation</h2>
          <p className="text-xs text-slate-500">
            Update your resume, rehearse interview questions, or browse matching jobs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/resume-analyzer"
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            <span>Resume Analyzer</span>
          </Link>

          <Link
            to="/interview-prep"
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
            <span>Interview Prep</span>
          </Link>

          <Link
            to="/jobs"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Find Jobs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
};
