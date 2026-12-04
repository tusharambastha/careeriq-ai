import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  fetchRoadmap,
  createRoadmapApi,
  updateRoadmapGoalsApi,
  addMilestoneApi,
  updateMilestoneApi,
  deleteMilestoneApi,
  addRoadmapTaskApi,
  updateRoadmapTaskApi,
  deleteRoadmapTaskApi,
} from '../services/roadmapApi';
import {
  PageHeader,
  ProgressBar,
  StatusNotice,
  PageSkeleton,
} from '../components/ui/DesignSystem';
import { Modal } from '../components/Modal';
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
  Briefcase,
  AlertCircle,
  Plus,
  Trash2,
  Pencil,
  CheckSquare,
  Square,
  Target,
  RefreshCw,
  Compass,
} from 'lucide-react';

const normalizeStatus = (status) => {
  if (!status) return 'upcoming';
  const s = String(status).toLowerCase().replace(/_/g, '-');
  if (s === 'completed' || s === 'in-progress' || s === 'upcoming' || s === 'locked') {
    return s;
  }
  return 'upcoming';
};

const toBackendStatus = (status) => {
  const s = normalizeStatus(status);
  if (s === 'completed') return 'COMPLETED';
  if (s === 'in-progress') return 'IN_PROGRESS';
  if (s === 'locked') return 'LOCKED';
  return 'UPCOMING';
};

const EMPTY_GOAL_FORM = {
  currentRole: '',
  targetRole: '',
  currentSalaryMedian: '',
  targetSalaryMedian: '',
  estimatedTimeToAchieve: '6 — 12 Months',
  useStarterMilestones: true,
};

const EMPTY_MILESTONE_FORM = {
  title: '',
  description: '',
  duration: '4 weeks',
  skillsText: '',
  tasksText: '',
};

export const CareerRoadmapPage = () => {
  const { roadmap: demoRoadmap, authToken, isAuthenticated, addToast } = useApp();

  const [liveRoadmap, setLiveRoadmap] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [demoPhases, setDemoPhases] = useState(demoRoadmap.phases);

  const [expandedPhaseId, setExpandedPhaseId] = useState(
    demoRoadmap.phases.find((p) => p.status === 'in-progress')?.id ||
      demoRoadmap.phases[0]?.id ||
      null
  );
  const [taskDrafts, setTaskDrafts] = useState({});

  const [goalForm, setGoalForm] = useState(EMPTY_GOAL_FORM);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [milestoneForm, setMilestoneForm] = useState(EMPTY_MILESTONE_FORM);
  const [formError, setFormError] = useState('');

  const syncExpandedPhase = useCallback((phasesList) => {
    if (!Array.isArray(phasesList) || phasesList.length === 0) {
      setExpandedPhaseId(null);
      return;
    }
    setExpandedPhaseId((prev) => {
      if (prev && phasesList.some((p) => p.id === prev)) {
        return prev;
      }
      return (
        phasesList.find((p) => normalizeStatus(p.status) === 'in-progress')?.id ||
        phasesList[0].id
      );
    });
  }, []);

  const loadRoadmapFromBackend = useCallback(async () => {
    if (!isAuthenticated || !authToken) return;
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await fetchRoadmap(authToken);
      setLiveRoadmap(data);
      if (data?.configured) {
        syncExpandedPhase(data.phases || []);
      }
    } catch (err) {
      setLoadError(err.message || 'Unable to load your Career Roadmap from backend.');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, authToken, syncExpandedPhase]);

  useEffect(() => {
    if (!isAuthenticated || !authToken) {
      setLiveRoadmap(null);
      setLoadError('');
      setExpandedPhaseId(
        demoRoadmap.phases.find((p) => p.status === 'in-progress')?.id ||
          demoRoadmap.phases[0]?.id ||
          null
      );
      return;
    }
    loadRoadmapFromBackend();
  }, [isAuthenticated, authToken, demoRoadmap.phases, loadRoadmapFromBackend]);

  const activeRoadmap = isAuthenticated ? liveRoadmap : { ...demoRoadmap, phases: demoPhases };
  const phases = (activeRoadmap?.phases || []).map((p) => ({
    ...p,
    normalizedStatus: normalizeStatus(p.status),
    skillsGained: p.skillsGained || [],
    tasks: p.tasks || [],
  }));

  const completedCount = phases.filter((p) => p.normalizedStatus === 'completed').length;
  const overallProgress =
    isAuthenticated && liveRoadmap
      ? liveRoadmap.overallProgress ?? 0
      : phases.length > 0
        ? Math.round(phases.reduce((sum, p) => sum + (p.progress || 0), 0) / phases.length)
        : 0;

  const readinessScore =
    isAuthenticated && liveRoadmap
      ? liveRoadmap.overallReadinessScore ?? 0
      : demoRoadmap.overallReadinessScore;

  const activePhase =
    phases.find((p) => p.normalizedStatus === 'in-progress') ||
    phases.find((p) => p.normalizedStatus !== 'completed') ||
    null;

  const nextMilestone = phases.find(
    (p) => p.id !== activePhase?.id && p.normalizedStatus !== 'completed'
  );

  const openGoalEditor = () => {
    setFormError('');
    if (liveRoadmap?.configured) {
      setGoalForm({
        currentRole: liveRoadmap.currentRole || '',
        targetRole: liveRoadmap.targetRole || '',
        currentSalaryMedian: liveRoadmap.currentSalaryMedian || '',
        targetSalaryMedian: liveRoadmap.targetSalaryMedian || '',
        estimatedTimeToAchieve: liveRoadmap.estimatedTimeToAchieve || '6 — 12 Months',
        useStarterMilestones: true,
      });
    } else {
      setGoalForm(EMPTY_GOAL_FORM);
    }
    setIsGoalModalOpen(true);
  };

  const handleCreateInitialRoadmap = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!goalForm.currentRole.trim() || !goalForm.targetRole.trim()) {
      setFormError('Please enter both your current role and target role.');
      return;
    }

    setIsSaving(true);
    try {
      const updated = await createRoadmapApi(authToken, {
        currentRole: goalForm.currentRole.trim(),
        targetRole: goalForm.targetRole.trim(),
        currentSalaryMedian: goalForm.currentSalaryMedian.trim() || null,
        targetSalaryMedian: goalForm.targetSalaryMedian.trim() || null,
        estimatedTimeToAchieve: goalForm.estimatedTimeToAchieve.trim() || '6 — 12 Months',
        useStarterMilestones: goalForm.useStarterMilestones,
      });
      setLiveRoadmap(updated);
      syncExpandedPhase(updated.phases || []);
      addToast('Career roadmap created and saved to your account!', 'success');
    } catch (err) {
      setFormError(err.message || 'Failed to create career roadmap.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveGoals = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!goalForm.currentRole.trim() || !goalForm.targetRole.trim()) {
      setFormError('Current role and target role are required.');
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateRoadmapGoalsApi(authToken, {
        currentRole: goalForm.currentRole.trim(),
        targetRole: goalForm.targetRole.trim(),
        currentSalaryMedian: goalForm.currentSalaryMedian.trim() || null,
        targetSalaryMedian: goalForm.targetSalaryMedian.trim() || null,
        estimatedTimeToAchieve: goalForm.estimatedTimeToAchieve.trim() || '6 — 12 Months',
      });
      setLiveRoadmap(updated);
      setIsGoalModalOpen(false);
      addToast('Career goals updated.', 'success');
    } catch (err) {
      setFormError(err.message || 'Failed to update career goals.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRegenerateStarterRoadmap = async () => {
    setFormError('');
    if (!goalForm.currentRole.trim() || !goalForm.targetRole.trim()) {
      setFormError('Current role and target role are required.');
      return;
    }

    setIsSaving(true);
    try {
      const updated = await createRoadmapApi(authToken, {
        currentRole: goalForm.currentRole.trim(),
        targetRole: goalForm.targetRole.trim(),
        currentSalaryMedian: goalForm.currentSalaryMedian.trim() || null,
        targetSalaryMedian: goalForm.targetSalaryMedian.trim() || null,
        estimatedTimeToAchieve: goalForm.estimatedTimeToAchieve.trim() || '6 — 12 Months',
        useStarterMilestones: true,
      });
      setLiveRoadmap(updated);
      syncExpandedPhase(updated.phases || []);
      setIsGoalModalOpen(false);
      addToast('Starter milestones regenerated for your updated target role.', 'success');
    } catch (err) {
      setFormError(err.message || 'Failed to regenerate starter milestones.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!milestoneForm.title.trim() || !milestoneForm.description.trim()) {
      setFormError('Milestone title and description are required.');
      return;
    }

    const skillsGained = milestoneForm.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const tasks = milestoneForm.tasksText
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean);

    setIsSaving(true);
    try {
      const updated = await addMilestoneApi(authToken, {
        title: milestoneForm.title.trim(),
        description: milestoneForm.description.trim(),
        duration: milestoneForm.duration.trim() || '4 weeks',
        skillsGained,
        tasks,
      });
      setLiveRoadmap(updated);
      const newest = updated.phases?.[updated.phases.length - 1];
      if (newest?.id) {
        setExpandedPhaseId(newest.id);
      }
      setMilestoneForm(EMPTY_MILESTONE_FORM);
      setIsMilestoneModalOpen(false);
      addToast('Skill milestone added to your roadmap.', 'success');
    } catch (err) {
      setFormError(err.message || 'Failed to add milestone.');
    } finally {
      setIsSaving(false);
    }
  };

  const togglePhaseComplete = async (phase) => {
    const isDone = normalizeStatus(phase.status) === 'completed';
    const nextDemoStatus = isDone ? 'in-progress' : 'completed';

    if (!isAuthenticated) {
      setDemoPhases((prev) =>
        prev.map((p) => {
          if (p.id === phase.id) {
            const nextProg = isDone ? 50 : 100;
            addToast(`Demo preview: Milestone updated to ${nextDemoStatus.toUpperCase()}`, 'info');
            return { ...p, status: nextDemoStatus, progress: nextProg };
          }
          return p;
        })
      );
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateMilestoneApi(authToken, phase.id, {
        status: toBackendStatus(nextDemoStatus),
      });
      setLiveRoadmap(updated);
      addToast(
        isDone ? 'Milestone reopened as In Progress.' : 'Milestone marked as completed!',
        'success'
      );
    } catch (err) {
      addToast(err.message || 'Could not update milestone status.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteMilestone = async (milestoneId) => {
    if (!isAuthenticated) return;
    setIsSaving(true);
    try {
      const updated = await deleteMilestoneApi(authToken, milestoneId);
      setLiveRoadmap(updated);
      syncExpandedPhase(updated.phases || []);
      addToast('Milestone removed from roadmap.', 'info');
    } catch (err) {
      addToast(err.message || 'Could not delete milestone.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleTask = async (task) => {
    if (!isAuthenticated) return;
    setIsSaving(true);
    try {
      const updated = await updateRoadmapTaskApi(authToken, task.id, {
        completed: !task.completed,
      });
      setLiveRoadmap(updated);
    } catch (err) {
      addToast(err.message || 'Could not update learning task.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddTask = async (e, milestoneId) => {
    e.preventDefault();
    if (!isAuthenticated) return;
    const title = (taskDrafts[milestoneId] || '').trim();
    if (!title) return;

    setIsSaving(true);
    try {
      const updated = await addRoadmapTaskApi(authToken, milestoneId, { title });
      setLiveRoadmap(updated);
      setTaskDrafts((prev) => ({ ...prev, [milestoneId]: '' }));
      addToast('Learning task added.', 'success');
    } catch (err) {
      addToast(err.message || 'Could not add learning task.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!isAuthenticated) return;
    setIsSaving(true);
    try {
      const updated = await deleteRoadmapTaskApi(authToken, taskId);
      setLiveRoadmap(updated);
      addToast('Learning task removed.', 'info');
    } catch (err) {
      addToast(err.message || 'Could not remove learning task.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (normalizeStatus(status)) {
      case 'completed':
        return {
          label: 'Completed',
          classes: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
        };
      case 'in-progress':
        return {
          label: 'In Progress',
          classes: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30',
        };
      case 'upcoming':
        return {
          label: 'Upcoming',
          classes: 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700',
        };
      default:
        return {
          label: 'Locked',
          classes: 'bg-slate-100/80 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800',
        };
    }
  };

  const displayRoadmap = activeRoadmap;

  if (isAuthenticated && loadError && !liveRoadmap) {
    return (
      <div className="ciq-card border-rose-200 dark:border-rose-500/30 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-white">Unable to Load Career Roadmap</h1>
            <p className="text-sm text-rose-700 dark:text-rose-300 mt-1">{loadError}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadRoadmapFromBackend}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold transition-colors"
          >
            Sign In Again
          </Link>
        </div>
      </div>
    );
  }

  if (isAuthenticated && (!liveRoadmap || isLoading)) {
    return <PageSkeleton cards={4} />;
  }

  if (isAuthenticated && liveRoadmap && !liveRoadmap.configured) {
    return (
      <div className="space-y-6">
        <PageHeader
          tinted
          breadcrumbs={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Career Roadmap' },
          ]}
          badge={
            <>
              <Target className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Career Roadmap Setup</span>
            </>
          }
          title="Set up your personalized career roadmap"
          subtitle="Define your current role and career destination to save persistent milestones and learning tasks in PostgreSQL."
        />

        {liveRoadmap.detectedResumeSkills && liveRoadmap.detectedResumeSkills.length > 0 && (
          <div className="bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 rounded-2xl p-5 space-y-2.5">
            <p className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
              Linked Resume Skills ({liveRoadmap.basedOnResumeFileName})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {liveRoadmap.detectedResumeSkills.map((sk) => (
                <span
                  key={sk}
                  className="text-xs font-medium bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 rounded-full"
                >
                  {sk}
                </span>
              ))}
            </div>
          </div>
        )}

        <section className="ciq-card p-6 sm:p-8">
          <form onSubmit={handleCreateInitialRoadmap} className="space-y-5">
            {formError && <StatusNotice tone="error">{formError}</StatusNotice>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="ciq-label">Current Role *</label>
                <input
                  type="text"
                  required
                  value={goalForm.currentRole}
                  onChange={(e) => setGoalForm({ ...goalForm, currentRole: e.target.value })}
                  placeholder="e.g. Junior Java Developer"
                  className="ciq-input"
                />
              </div>

              <div>
                <label className="ciq-label">Target Role *</label>
                <input
                  type="text"
                  required
                  value={goalForm.targetRole}
                  onChange={(e) => setGoalForm({ ...goalForm, targetRole: e.target.value })}
                  placeholder="e.g. Senior Backend Engineer"
                  className="ciq-input"
                />
              </div>

              <div>
                <label className="ciq-label">Estimated Timeframe</label>
                <input
                  type="text"
                  value={goalForm.estimatedTimeToAchieve}
                  onChange={(e) =>
                    setGoalForm({ ...goalForm, estimatedTimeToAchieve: e.target.value })
                  }
                  placeholder="e.g. 6 — 12 Months"
                  className="ciq-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="ciq-label">Current Comp</label>
                  <input
                    type="text"
                    value={goalForm.currentSalaryMedian}
                    onChange={(e) =>
                      setGoalForm({ ...goalForm, currentSalaryMedian: e.target.value })
                    }
                    placeholder="e.g. $95,000"
                    className="ciq-input"
                  />
                </div>
                <div>
                  <label className="ciq-label">Target Comp</label>
                  <input
                    type="text"
                    value={goalForm.targetSalaryMedian}
                    onChange={(e) =>
                      setGoalForm({ ...goalForm, targetSalaryMedian: e.target.value })
                    }
                    placeholder="e.g. $145,000"
                    className="ciq-input"
                  />
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={goalForm.useStarterMilestones}
                onChange={(e) =>
                  setGoalForm({ ...goalForm, useStarterMilestones: e.target.checked })
                }
                className="rounded border-slate-300 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 focus:ring-indigo-500"
              />
              <span>
                Include role-aligned starter milestones and learning tasks (starts at 0% completion)
              </span>
            </label>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
              >
                {isSaving ? 'Saving Roadmap...' : 'Create My Career Roadmap'}
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  }

  const compensationText =
    displayRoadmap?.currentSalaryMedian && displayRoadmap?.targetSalaryMedian
      ? `${displayRoadmap.currentSalaryMedian} → ${displayRoadmap.targetSalaryMedian}`
      : displayRoadmap?.targetSalaryMedian || displayRoadmap?.currentSalaryMedian || 'Not specified';

  return (
    <div className="space-y-7">
      {!isAuthenticated && (
        <StatusNotice
          tone="warning"
          title="Demo Preview Mode"
          action={
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-block"
            >
              Sign In
            </Link>
          }
        >
          Changes here are temporary. Sign in to persist your career goals, milestones, and learning tasks in PostgreSQL.
        </StatusNotice>
      )}

      {/* 1. Header */}
      <PageHeader
        tinted
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Career Roadmap' },
        ]}
        badge={
          <>
            <Compass className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>{isAuthenticated ? 'Live PostgreSQL Roadmap' : 'Preview Roadmap'}</span>
          </>
        }
        badgeTone={isAuthenticated ? 'emerald' : 'violet'}
        title="Career Roadmap"
        subtitle={`Structured skill progression from ${displayRoadmap?.currentRole || 'Current Role'} to ${displayRoadmap?.targetRole || 'Target Role'}.`}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="text-xs bg-white dark:bg-[#0F1629] border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 shadow-sm">
              <span className="text-slate-600 dark:text-slate-400 block text-[11px]">Timeframe</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {displayRoadmap?.estimatedTimeToAchieve || 'Flexible'}
              </span>
            </div>

            {isAuthenticated && (
              <>
                <button
                  type="button"
                  onClick={openGoalEditor}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Goals</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormError('');
                    setMilestoneForm(EMPTY_MILESTONE_FORM);
                    setIsMilestoneModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Milestone</span>
                </button>
              </>
            )}
          </div>
        }
      />

      {/* 2. Overall Progress */}
      <section aria-label="Overall Progress" className="ciq-card p-6 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 pb-5 border-b border-slate-200/80 dark:border-slate-800/80">
          <div>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Readiness Score</span>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
              {readinessScore}%
            </span>
          </div>

          <div>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Roadmap Progress</span>
            <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1 block">
              {overallProgress}%
            </span>
          </div>

          <div>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Completed Milestones</span>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
              {completedCount} / {phases.length}
            </span>
            {isAuthenticated && liveRoadmap && liveRoadmap.totalTasks > 0 && (
              <span className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 block">
                {liveRoadmap.completedTasks} / {liveRoadmap.totalTasks} learning tasks
              </span>
            )}
          </div>

          <div>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Target Compensation</span>
            <span className="text-lg font-extrabold text-slate-900 dark:text-white mt-1.5 block">
              {compensationText}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Overall Milestone Completion</span>
            <span className="font-bold text-slate-900 dark:text-white">{overallProgress}%</span>
          </div>
          <ProgressBar value={overallProgress} tone="violet" height="h-2.5" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs pt-1">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800/90">
            <span className="text-slate-600 dark:text-slate-400 block text-[11px]">Current Active Phase</span>
            <span className="font-bold text-slate-900 dark:text-white mt-0.5 block">
              {activePhase
                ? `${activePhase.number}. ${activePhase.title}`
                : phases.length > 0
                  ? 'All phases completed'
                  : 'No milestones added yet'}
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800/90">
            <span className="text-slate-600 dark:text-slate-400 block text-[11px]">Next Milestone</span>
            <span className="font-bold text-slate-900 dark:text-white mt-0.5 block">
              {nextMilestone
                ? `${nextMilestone.number}. ${nextMilestone.title}`
                : phases.length > 0
                  ? 'Target milestones complete'
                  : 'Add a milestone to begin'}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Current Learning Focus */}
      {activePhase && (
        <section
          aria-label="Current Learning Focus"
          className="ciq-card border-l-4 border-l-indigo-500 p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Current Learning Focus &middot; Phase {activePhase.number}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                {activePhase.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">{activePhase.description}</p>
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => togglePhaseComplete(activePhase)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors shrink-0 self-start sm:self-center shadow-sm"
            >
              Mark Phase Complete
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">{activePhase.duration}</span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">{activePhase.progress}%</span>
            </div>
            <ProgressBar value={activePhase.progress} tone="violet" />
          </div>

          {activePhase.tasks.length > 0 && (
            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block">
                Learning Tasks (
                {activePhase.completedTaskCount ??
                  activePhase.tasks.filter((t) => t.completed).length}{' '}
                / {activePhase.tasks.length})
              </span>
              <div className="space-y-1.5">
                {activePhase.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleToggleTask(task)}
                    className="w-full text-left flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D18] hover:bg-indigo-50/70 dark:hover:bg-indigo-500/10 text-xs transition-colors"
                  >
                    {task.completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-600 dark:text-slate-400 shrink-0" />
                    )}
                    <span
                      className={
                        task.completed
                          ? 'line-through text-slate-600 dark:text-slate-400'
                          : 'text-slate-800 dark:text-slate-200 font-medium'
                      }
                    >
                      {task.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activePhase.skillsGained.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {activePhase.skillsGained.map((skill) => (
                <span
                  key={skill}
                  className="text-xs font-medium bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-indigo-900 dark:text-indigo-200 px-2.5 py-1 rounded-full"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 4. Roadmap Phases Timeline Accordion */}
      <section aria-label="Roadmap Phases" className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Roadmap Phases</h2>
          <span className="text-xs text-slate-600 dark:text-slate-400">Select a phase to manage tasks</span>
        </div>

        {phases.length === 0 ? (
          <div className="ciq-card p-8 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Your roadmap has no milestones yet. Add your first skill milestone to start tracking tasks and progress.
            </p>
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setFormError('');
                  setMilestoneForm(EMPTY_MILESTONE_FORM);
                  setIsMilestoneModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add First Milestone
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {phases.map((ph) => {
              const isExpanded = expandedPhaseId === ph.id;
              const isCompleted = ph.normalizedStatus === 'completed';
              const isInProgress = ph.normalizedStatus === 'in-progress';
              const isLocked = ph.normalizedStatus === 'locked';
              const badge = getStatusBadge(ph.status);

              return (
                <div
                  key={ph.id}
                  className={`bg-white dark:bg-[#0F1629] rounded-2xl border overflow-hidden transition-all shadow-card ${
                    isExpanded
                      ? 'border-indigo-500 shadow-card-hover'
                      : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedPhaseId(isExpanded ? null : ph.id)}
                    className="w-full text-left p-5 flex items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 border ${
                          isCompleted
                            ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                            : isInProgress
                              ? 'bg-indigo-600 text-white border-indigo-500'
                              : 'bg-slate-50 dark:bg-[#090D18] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        ) : isLocked ? (
                          <Lock className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                        ) : (
                          ph.number
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ph.title}</h3>
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badge.classes}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">
                          {ph.duration} &middot; {ph.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="hidden sm:block text-right">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{ph.progress}%</span>
                        <div className="w-20 bg-slate-50 dark:bg-[#090D18] h-1.5 rounded-full overflow-hidden mt-1">
                          <div
                            className={`h-full ${isCompleted ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                            style={{ width: `${ph.progress}%` }}
                          />
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50 dark:bg-[#090D18] space-y-4 text-xs">
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{ph.description}</p>

                      {ph.skillsGained.length > 0 && (
                        <div>
                          <span className="font-bold text-slate-800 dark:text-slate-200 block mb-2">
                            Skills &amp; Topics Included
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {ph.skillsGained.map((sk) => (
                              <span
                                key={sk}
                                className="bg-white dark:bg-[#0F1629] border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-full text-slate-700 dark:text-slate-300 text-xs font-medium"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {isAuthenticated && (
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              Learning Tasks (
                              {ph.completedTaskCount ??
                                ph.tasks.filter((t) => t.completed).length}{' '}
                              / {ph.tasks.length})
                            </span>
                          </div>

                          {ph.tasks.length > 0 ? (
                            <div className="space-y-1.5">
                              {ph.tasks.map((task) => (
                                <div
                                  key={task.id}
                                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-white dark:bg-[#0F1629] border border-slate-200 dark:border-slate-800 rounded-xl"
                                >
                                  <button
                                    type="button"
                                    disabled={isSaving}
                                    onClick={() => handleToggleTask(task)}
                                    className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                                  >
                                    {task.completed ? (
                                      <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    ) : (
                                      <Square className="w-4 h-4 text-slate-600 dark:text-slate-400 shrink-0" />
                                    )}
                                    <span
                                      className={`truncate ${
                                        task.completed
                                          ? 'line-through text-slate-600 dark:text-slate-400'
                                          : 'text-slate-800 dark:text-slate-200 font-medium'
                                      }`}
                                    >
                                      {task.title}
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    disabled={isSaving}
                                    onClick={() => handleDeleteTask(task.id)}
                                    aria-label={`Remove task ${task.title}`}
                                    className="p-1 text-slate-600 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-300 rounded-lg transition-colors shrink-0"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-slate-600 dark:text-slate-400 italic">
                              No learning tasks yet. Add concrete steps below to track progress automatically.
                            </p>
                          )}

                          <form
                            onSubmit={(e) => handleAddTask(e, ph.id)}
                            className="flex items-center gap-2 pt-1"
                          >
                            <input
                              type="text"
                              value={taskDrafts[ph.id] || ''}
                              onChange={(e) =>
                                setTaskDrafts((prev) => ({
                                  ...prev,
                                  [ph.id]: e.target.value,
                                }))
                              }
                              placeholder="Add a learning task (e.g., Build integration test suite)..."
                              className="ciq-input py-2 text-xs flex-1"
                            />
                            <button
                              type="submit"
                              disabled={isSaving || !(taskDrafts[ph.id] || '').trim()}
                              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 text-slate-900 dark:text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors shrink-0"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add Task
                            </button>
                          </form>
                        </div>
                      )}

                      {ph.verifiedCredentials && (
                        <div className="p-3 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 rounded-xl flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-medium">
                          <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>{ph.verifiedCredentials}</span>
                        </div>
                      )}

                      {ph.recommendedCourses && (
                        <div>
                          <span className="font-bold text-slate-800 dark:text-slate-200 block mb-2">
                            Recommended Resources
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {ph.recommendedCourses.map((c, idx) => (
                              <div
                                key={idx}
                                className="p-3.5 bg-white dark:bg-[#0F1629] border border-slate-200 dark:border-slate-800 rounded-xl"
                              >
                                <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                                  <span className="inline-flex items-center gap-1">
                                    <BookOpen className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                                    {c.provider}
                                  </span>
                                  <span>
                                    {c.hours} hrs &middot; ★ {c.rating}
                                  </span>
                                </div>
                                <p className="font-semibold text-slate-900 dark:text-white text-xs">{c.title}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="pt-2 flex items-center justify-between gap-3">
                        {isAuthenticated ? (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleDeleteMilestone(ph.id)}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete Milestone
                          </button>
                        ) : (
                          <span />
                        )}

                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => togglePhaseComplete(ph)}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors disabled:opacity-60 ${
                            isCompleted
                              ? 'bg-slate-50 dark:bg-[#090D18] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                              : 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-500'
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
        )}
      </section>

      {/* 5. Skill Gap Recommendations */}
      {displayRoadmap?.skillGaps && displayRoadmap.skillGaps.length > 0 && (
        <section aria-label="Skill Recommendations" className="ciq-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Recommended Skill Focus Areas
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Current proficiency compared with target expectations for {displayRoadmap?.targetRole}.
              </p>
            </div>
            {isAuthenticated && liveRoadmap?.basedOnResumeFileName && (
              <span className="text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full self-start sm:self-auto">
                Informed by {liveRoadmap.basedOnResumeFileName}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {displayRoadmap.skillGaps.map((gap) => (
              <div
                key={gap.skill}
                className="p-4 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800/90 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">{gap.skill}</span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                    {gap.importance} Priority
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                  <span>Current: {gap.current}%</span>
                  <span>Target: {gap.required}%</span>
                </div>
                <ProgressBar
                  value={Math.min(100, Math.round((gap.current / Math.max(1, gap.required)) * 100))}
                  tone="violet"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Next Actions */}
      <section
        aria-label="Next Actions"
        className="ciq-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Continue Your Preparation</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Update your resume, rehearse interview questions, or browse matching jobs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/resume-analyzer"
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
            <span>Resume Analyzer</span>
          </Link>

          <Link
            to="/interview-prep"
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
            <span>Interview Prep</span>
          </Link>

          <Link
            to="/jobs"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 shadow-sm"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Find Jobs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Edit Career Goals Modal */}
      <Modal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        title="Edit Career Goals"
        subtitle="Update your target role, timeframe, or compensation benchmark."
      >
        <form onSubmit={handleSaveGoals} className="space-y-4">
          {formError && <StatusNotice tone="error">{formError}</StatusNotice>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="ciq-label">Current Role *</label>
              <input
                type="text"
                required
                value={goalForm.currentRole}
                onChange={(e) => setGoalForm({ ...goalForm, currentRole: e.target.value })}
                className="ciq-input"
              />
            </div>

            <div>
              <label className="ciq-label">Target Role *</label>
              <input
                type="text"
                required
                value={goalForm.targetRole}
                onChange={(e) => setGoalForm({ ...goalForm, targetRole: e.target.value })}
                className="ciq-input"
              />
            </div>

            <div>
              <label className="ciq-label">Estimated Timeframe *</label>
              <input
                type="text"
                required
                value={goalForm.estimatedTimeToAchieve}
                onChange={(e) =>
                  setGoalForm({ ...goalForm, estimatedTimeToAchieve: e.target.value })
                }
                className="ciq-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="ciq-label">Current Comp</label>
                <input
                  type="text"
                  value={goalForm.currentSalaryMedian}
                  onChange={(e) =>
                    setGoalForm({ ...goalForm, currentSalaryMedian: e.target.value })
                  }
                  className="ciq-input"
                />
              </div>
              <div>
                <label className="ciq-label">Target Comp</label>
                <input
                  type="text"
                  value={goalForm.targetSalaryMedian}
                  onChange={(e) =>
                    setGoalForm({ ...goalForm, targetSalaryMedian: e.target.value })
                  }
                  className="ciq-input"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={handleRegenerateStarterRoadmap}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              Reset Starter Milestones
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsGoalModalOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors"
              >
                {isSaving ? 'Saving...' : 'Save Goals'}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Add Milestone Modal */}
      <Modal
        isOpen={isMilestoneModalOpen}
        onClose={() => setIsMilestoneModalOpen(false)}
        title="Add Skill Milestone"
        subtitle="Create a custom roadmap phase with skills and actionable learning tasks."
      >
        <form onSubmit={handleAddMilestone} className="space-y-4">
          {formError && <StatusNotice tone="error">{formError}</StatusNotice>}

          <div>
            <label className="ciq-label">Milestone Title *</label>
            <input
              type="text"
              required
              value={milestoneForm.title}
              onChange={(e) => setMilestoneForm({ ...milestoneForm, title: e.target.value })}
              placeholder="e.g. Distributed Caching & Redis Patterns"
              className="ciq-input"
            />
          </div>

          <div>
            <label className="ciq-label">Description *</label>
            <textarea
              rows={2}
              required
              value={milestoneForm.description}
              onChange={(e) => setMilestoneForm({ ...milestoneForm, description: e.target.value })}
              placeholder="What capability will this milestone build?"
              className="ciq-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="ciq-label">Duration</label>
              <input
                type="text"
                value={milestoneForm.duration}
                onChange={(e) => setMilestoneForm({ ...milestoneForm, duration: e.target.value })}
                placeholder="e.g. 4 weeks"
                className="ciq-input"
              />
            </div>

            <div>
              <label className="ciq-label">Skills Covered (comma-separated)</label>
              <input
                type="text"
                value={milestoneForm.skillsText}
                onChange={(e) =>
                  setMilestoneForm({ ...milestoneForm, skillsText: e.target.value })
                }
                placeholder="e.g. Redis, Cache Invalidation, Latency Profiling"
                className="ciq-input"
              />
            </div>
          </div>

          <div>
            <label className="ciq-label">Initial Learning Tasks (one per line)</label>
            <textarea
              rows={3}
              value={milestoneForm.tasksText}
              onChange={(e) => setMilestoneForm({ ...milestoneForm, tasksText: e.target.value })}
              placeholder={'Benchmark cache hit ratio\nImplement TTL eviction policy'}
              className="ciq-input"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsMilestoneModalOpen(false)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors"
            >
              {isSaving ? 'Adding...' : 'Add Milestone'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
