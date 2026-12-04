import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  fetchInterviewOverview,
  fetchInterviewHistory,
  submitInterviewAnswer,
  deleteInterviewSubmission,
} from '../services/interviewApi';
import {
  PageHeader,
  ProgressBar,
  ScoreRing,
  StatusNotice,
  PageSkeleton,
} from '../components/ui/DesignSystem';
import {
  Mic,
  MicOff,
  CheckCircle2,
  AlertCircle,
  Clock,
  HelpCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Info,
  Compass,
  FileText,
  Briefcase,
  History,
  Trash2,
  RefreshCw,
  BookOpen,
  MessageSquare,
} from 'lucide-react';

const formatDurationLabel = (totalSeconds) => {
  const secs = Math.max(0, Number(totalSeconds) || 0);
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
};

const formatDateTime = (iso) => {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

export const InterviewPrepPage = () => {
  const { interviewQuestions: demoQuestions, authToken, isAuthenticated, addToast } = useApp();

  const [liveOverview, setLiveOverview] = useState(null);
  const [answerHistory, setAnswerHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [historyFilterCurrentOnly, setHistoryFilterCurrentOnly] = useState(false);

  const [roleFilter, setRoleFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');

  const [selectedQuestionId, setSelectedQuestionId] = useState(demoQuestions[0]?.id || null);
  const [demoPracticedIds, setDemoPracticedIds] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [candidateResponse, setCandidateResponse] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [showSampleTips, setShowSampleTips] = useState(false);

  const loadAuthenticatedData = useCallback(async () => {
    if (!isAuthenticated || !authToken) return;
    setIsLoading(true);
    setLoadError('');
    try {
      const [overviewResp, historyResp] = await Promise.all([
        fetchInterviewOverview(authToken),
        fetchInterviewHistory(authToken),
      ]);
      setLiveOverview(overviewResp);
      setAnswerHistory(Array.isArray(historyResp) ? historyResp : []);
      if (overviewResp?.questions?.length > 0) {
        setSelectedQuestionId((prev) =>
          prev && overviewResp.questions.some((q) => q.id === prev)
            ? prev
            : overviewResp.questions[0].id
        );
      }
    } catch (err) {
      setLoadError(err.message || 'Unable to load Interview Preparation from backend.');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, authToken]);

  useEffect(() => {
    if (!isAuthenticated || !authToken) {
      setLiveOverview(null);
      setAnswerHistory([]);
      setLoadError('');
      setSubmissionResult(null);
      setSubmitError('');
      setSelectedQuestionId(demoQuestions[0]?.id || null);
      return;
    }
    loadAuthenticatedData();
  }, [isAuthenticated, authToken, demoQuestions, loadAuthenticatedData]);

  const activeQuestions = useMemo(() => {
    if (isAuthenticated && liveOverview?.questions) {
      return liveOverview.questions.map((q) => ({
        ...q,
        categoryDisplay: q.categoryLabel || q.category,
      }));
    }
    return demoQuestions.map((q) => ({
      ...q,
      categoryDisplay: q.category,
      practiced: demoPracticedIds.includes(q.id),
      attemptCount: demoPracticedIds.includes(q.id) ? 1 : 0,
    }));
  }, [isAuthenticated, liveOverview, demoQuestions, demoPracticedIds]);

  const uniqueRoles = useMemo(
    () => Array.from(new Set(activeQuestions.map((q) => q.role).filter(Boolean))),
    [activeQuestions]
  );

  const uniqueCategories = useMemo(
    () => Array.from(new Set(activeQuestions.map((q) => q.categoryDisplay).filter(Boolean))),
    [activeQuestions]
  );

  const uniqueDifficulties = useMemo(
    () => Array.from(new Set(activeQuestions.map((q) => q.difficulty).filter(Boolean))),
    [activeQuestions]
  );

  const filteredQuestions = useMemo(() => {
    return activeQuestions.filter((q) => {
      const matchesRole = roleFilter === 'all' || q.role === roleFilter;
      const matchesCategory = categoryFilter === 'all' || q.categoryDisplay === categoryFilter;
      const matchesDifficulty = difficultyFilter === 'all' || q.difficulty === difficultyFilter;
      return matchesRole && matchesCategory && matchesDifficulty;
    });
  }, [activeQuestions, roleFilter, categoryFilter, difficultyFilter]);

  const activeIndex = Math.max(
    0,
    filteredQuestions.findIndex((q) => q.id === selectedQuestionId)
  );
  const activeQuestion = filteredQuestions[activeIndex] || filteredQuestions[0] || null;

  useEffect(() => {
    if (
      filteredQuestions.length > 0 &&
      !filteredQuestions.some((q) => q.id === selectedQuestionId)
    ) {
      setSelectedQuestionId(filteredQuestions[0].id);
      setSubmissionResult(null);
      setSubmitError('');
      setCandidateResponse('');
      setShowSampleTips(false);
    }
  }, [filteredQuestions, selectedQuestionId]);

  useEffect(() => {
    let interval = null;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const handleSelectQuestion = (questionId) => {
    setSelectedQuestionId(questionId);
    setSubmissionResult(null);
    setSubmitError('');
    setCandidateResponse('');
    setShowSampleTips(false);
    setIsRecording(false);
    setRecordingSeconds(0);
  };

  const handlePrevQuestion = () => {
    if (filteredQuestions.length <= 1) return;
    const prevIdx = (activeIndex - 1 + filteredQuestions.length) % filteredQuestions.length;
    handleSelectQuestion(filteredQuestions[prevIdx].id);
  };

  const handleNextQuestion = () => {
    if (filteredQuestions.length <= 1) return;
    const nextIdx = (activeIndex + 1) % filteredQuestions.length;
    handleSelectQuestion(filteredQuestions[nextIdx].id);
  };

  const handleResetFilters = () => {
    setRoleFilter('all');
    setCategoryFilter('all');
    setDifficultyFilter('all');
  };

  const handleToggleRecord = () => {
    if (!isRecording) {
      setIsRecording(true);
      setRecordingSeconds(0);
      addToast('Practice timer started.', 'info');
    } else {
      setIsRecording(false);
      addToast('Practice timer stopped.', 'info');
    }
  };

  const handleAutofillSampleAnswer = () => {
    if (!activeQuestion || isAuthenticated) return;
    setCandidateResponse(activeQuestion.sampleAnswerPoints.join(' '));
    addToast('Loaded demo sample key points.', 'info');
  };

  const handleDemoEvaluate = (trimmed) => {
    setIsEvaluating(true);
    setSubmissionResult(null);
    setTimeout(() => {
      const words = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
      const wordCount = words.length;
      const responseLower = trimmed.toLowerCase();

      const matchedPoints = [];
      const missedPoints = [];
      (activeQuestion.sampleAnswerPoints || []).forEach((point) => {
        const keywords = point
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length > 4);
        const hits = keywords.filter((kw) => responseLower.includes(kw));
        if (hits.length >= 2 || (keywords.length > 0 && hits.length / keywords.length >= 0.25)) {
          matchedPoints.push(point);
        } else {
          missedPoints.push(point);
        }
      });

      const coverageRatio =
        activeQuestion.sampleAnswerPoints?.length > 0
          ? matchedPoints.length / activeQuestion.sampleAnswerPoints.length
          : 0.5;
      const lengthScore = Math.min(1, wordCount / 45);
      const overallScore = Math.min(
        96,
        Math.max(52, Math.round(55 + coverageRatio * 30 + lengthScore * 15))
      );

      setIsEvaluating(false);
      setDemoPracticedIds((prev) =>
        prev.includes(activeQuestion.id) ? prev : [...prev, activeQuestion.id]
      );
      setSubmissionResult({
        evaluationMode: 'DEMO_SIMULATED',
        aiScore: overallScore,
        rating:
          overallScore >= 85
            ? 'Strong Response'
            : overallScore >= 72
              ? 'Good Foundation'
              : 'Needs More Detail',
        wordCount,
        feedbackSummary:
          'Frontend demo preview scoring (sign in to save real practice answers and history to PostgreSQL).',
        strengths:
          matchedPoints.length > 0
            ? matchedPoints.map((pt) => `Covered key concept: ${pt}`)
            : [`Provided a ${wordCount}-word structured response.`],
        improvements:
          missedPoints.length > 0
            ? missedPoints.map((pt) => `Consider adding: ${pt}`)
            : ['Include concrete metrics and clear trade-off summaries.'],
        sampleAnswerPoints: activeQuestion.sampleAnswerPoints || [],
      });
      addToast('Demo preview evaluation complete.', 'info');
    }, 600);
  };

  const handleSubmitResponse = async () => {
    if (!activeQuestion) return;
    setSubmitError('');
    const trimmed = candidateResponse.trim();

    if (!trimmed) {
      setSubmitError('Please write your interview response before submitting.');
      return;
    }

    if (!isAuthenticated) {
      handleDemoEvaluate(trimmed);
      return;
    }

    if (trimmed.length < 10) {
      setSubmitError('Please enter at least 10 characters for your interview response.');
      return;
    }

    setIsEvaluating(true);
    setSubmissionResult(null);
    if (isRecording) {
      setIsRecording(false);
    }

    try {
      const result = await submitInterviewAnswer(authToken, {
        questionId: activeQuestion.id,
        answerText: trimmed,
        practiceDurationSeconds: recordingSeconds,
        useAi: Boolean(liveOverview?.aiAvailable),
      });
      setSubmissionResult(result);
      await loadAuthenticatedData();
      if (result.evaluationMode === 'GEMINI_AI') {
        addToast('Answer evaluated with Gemini AI and saved to PostgreSQL.', 'success');
      } else {
        addToast('Answer saved in Static Question Practice Mode.', 'success');
      }
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit interview answer.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleDeleteSubmission = async (submissionId) => {
    if (!isAuthenticated) return;
    try {
      await deleteInterviewSubmission(authToken, submissionId);
      setAnswerHistory((prev) => prev.filter((item) => item.id !== submissionId));
      if (submissionResult?.id === submissionId) {
        setSubmissionResult(null);
      }
      await loadAuthenticatedData();
      addToast('Submission removed from history.', 'info');
    } catch (err) {
      addToast(err.message || 'Could not remove submission.', 'error');
    }
  };

  const handleLoadHistoryAnswer = (item) => {
    setSelectedQuestionId(item.questionId);
    setCandidateResponse(item.answerText || '');
    setSubmissionResult(item);
    setSubmitError('');
    addToast('Loaded previous answer into editor.', 'info');
  };

  const practicedCount =
    isAuthenticated && liveOverview
      ? liveOverview.practicedQuestionCount ?? 0
      : demoPracticedIds.length;
  const totalQuestionCount =
    isAuthenticated && liveOverview
      ? liveOverview.totalQuestions ?? activeQuestions.length
      : activeQuestions.length;
  const sessionProgressPct =
    isAuthenticated && liveOverview
      ? liveOverview.progressPercentage ?? 0
      : activeQuestions.length > 0
        ? Math.round((demoPracticedIds.length / activeQuestions.length) * 100)
        : 0;

  const visibleHistory = useMemo(() => {
    if (!historyFilterCurrentOnly || !activeQuestion) return answerHistory;
    return answerHistory.filter((item) => item.questionId === activeQuestion.id);
  }, [answerHistory, historyFilterCurrentOnly, activeQuestion]);

  if (isAuthenticated && loadError && !liveOverview) {
    return (
      <div className="ciq-card border-rose-200 dark:border-rose-500/30 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-white">
              Unable to Load Interview Preparation
            </h1>
            <p className="text-sm text-rose-700 dark:text-rose-300 mt-1">{loadError}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadAuthenticatedData}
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

  if (isAuthenticated && (!liveOverview || isLoading)) {
    return <PageSkeleton cards={3} />;
  }

  const aiAvailable = Boolean(liveOverview?.aiAvailable);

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
          Practice answers here are temporary. Sign in to access all 6 categories (Java, Spring Boot, SQL, DSA, HR, Behavioral) and save progress to PostgreSQL.
        </StatusNotice>
      )}

      {/* 1. Header */}
      <PageHeader
        tinted
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Interview Preparation' },
        ]}
        badge={
          <>
            <MessageSquare className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>
              {isAuthenticated
                ? aiAvailable
                  ? 'Gemini AI Assisted'
                  : 'Static Question Practice Mode'
                : 'Simulated Practice Preview'}
            </span>
          </>
        }
        badgeTone={isAuthenticated && aiAvailable ? 'emerald' : 'violet'}
        title="Interview Preparation"
        subtitle="Practice Java, Spring Boot, SQL, DSA, HR, and Behavioral (STAR) interview questions with persistent progress tracking."
        meta={
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>
              {!isAuthenticated
                ? 'Audio timing and answer evaluation are simulated locally in this preview.'
                : aiAvailable
                  ? 'Answers are persisted in PostgreSQL and evaluated via Gemini AI.'
                  : 'Static Question Practice Mode: Gemini AI is currently unavailable; answers and progress persist in PostgreSQL.'}
            </span>
          </p>
        }
      />

      {/* 2. Preparation Overview */}
      <section aria-label="Preparation Overview" className="ciq-card p-6 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 items-center">
          <div>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Questions Practiced</span>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">
              {practicedCount} / {totalQuestionCount}
            </span>
          </div>

          <div>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Available Categories</span>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">
              {isAuthenticated && liveOverview?.categoryProgress
                ? liveOverview.categoryProgress.length
                : uniqueCategories.length}
            </span>
          </div>

          <div>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Current Question</span>
            <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5 block">
              {filteredQuestions.length > 0
                ? `${activeIndex + 1} of ${filteredQuestions.length}`
                : '0 of 0'}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Preparation Progress</span>
              <span className="font-bold text-slate-900 dark:text-white">{sessionProgressPct}%</span>
            </div>
            <ProgressBar value={sessionProgressPct} tone="violet" />
          </div>
        </div>

        {isAuthenticated && liveOverview?.categoryProgress && (
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                categoryFilter === 'all'
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-slate-50 dark:bg-[#090D18] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              All ({totalQuestionCount})
            </button>
            {liveOverview.categoryProgress.map((cat) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => setCategoryFilter(cat.label)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  categoryFilter === cat.label
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-slate-50 dark:bg-[#090D18] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                }`}
              >
                {cat.label} ({cat.practicedQuestions}/{cat.totalQuestions})
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 3. Practice Setup Filters */}
      <section aria-label="Practice Setup" className="ciq-card p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="prep-role-filter" className="ciq-label">
              Job Role
            </label>
            <select
              id="prep-role-filter"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="ciq-select"
            >
              <option value="all">All Roles</option>
              {uniqueRoles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prep-category-filter" className="ciq-label">
              Interview Category
            </label>
            <select
              id="prep-category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="ciq-select"
            >
              <option value="all">All Categories</option>
              {uniqueCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prep-difficulty-filter" className="ciq-label">
              Difficulty Level
            </label>
            <select
              id="prep-difficulty-filter"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="ciq-select"
            >
              <option value="all">All Levels</option>
              {uniqueDifficulties.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(roleFilter !== 'all' || categoryFilter !== 'all' || difficultyFilter !== 'all') && (
          <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-slate-800/80 text-xs">
            <span className="text-slate-600 dark:text-slate-400">
              Showing {filteredQuestions.length} matching question
              {filteredQuestions.length === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* 4. Question Practice Card */}
      {!activeQuestion ? (
        <section className="ciq-card p-10 text-center">
          <p className="text-sm font-bold text-slate-900 dark:text-white">No questions match the selected filters</p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Reset filters to view all available practice questions.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <section aria-label="Question Practice" className="ciq-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800/90">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold px-3 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30">
                {activeQuestion.categoryDisplay}
              </span>
              <span
                className={`text-xs font-semibold px-3 py-0.5 rounded-full border ${
                  activeQuestion.difficulty === 'Hard'
                    ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30'
                    : activeQuestion.difficulty === 'Easy'
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                      : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                }`}
              >
                {activeQuestion.difficulty}
              </span>
              {activeQuestion.practiced && (
                <span className="text-xs font-semibold px-3 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Practiced{activeQuestion.attemptCount > 1 ? ` (${activeQuestion.attemptCount}x)` : ''}
                </span>
              )}
              <span className="text-xs text-slate-600 dark:text-slate-400">{activeQuestion.role}</span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handlePrevQuestion}
                disabled={filteredQuestions.length <= 1}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 disabled:opacity-50 inline-flex items-center gap-1 font-semibold"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <span className="text-slate-600 dark:text-slate-400 font-semibold px-1.5">
                {activeIndex + 1} / {filteredQuestions.length}
              </span>
              <button
                type="button"
                onClick={handleNextQuestion}
                disabled={filteredQuestions.length <= 1}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 disabled:opacity-50 inline-flex items-center gap-1 font-semibold"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed">
              {activeQuestion.question}
            </h2>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800/90 text-xs sm:text-sm space-y-1.5">
            <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>Context &amp; Guidance</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{activeQuestion.starContext}</p>
          </div>

          <div className="space-y-3.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleRecord}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                    isRecording
                      ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30'
                      : 'bg-slate-50 dark:bg-[#090D18] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  }`}
                >
                  {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isRecording ? 'Stop Practice Timer' : 'Start Practice Timer'}</span>
                </button>

                {(isRecording || recordingSeconds > 0) && (
                  <span
                    className={`text-xs font-mono font-bold inline-flex items-center gap-1 ${
                      isRecording ? 'text-rose-700 dark:text-rose-300' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {formatDurationLabel(recordingSeconds)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3.5 text-xs">
                <button
                  type="button"
                  onClick={() => setShowSampleTips((prev) => !prev)}
                  className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold hover:underline inline-flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{showSampleTips ? 'Hide Key Points' : 'Show Key Points'}</span>
                </button>
                {!isAuthenticated && (
                  <button
                    type="button"
                    onClick={handleAutofillSampleAnswer}
                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold hover:underline"
                  >
                    Fill Sample Answer
                  </button>
                )}
              </div>
            </div>

            {showSampleTips && (
              <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-xs space-y-2">
                <span className="font-bold text-indigo-900 dark:text-indigo-200 block">
                  Study Guide — Suggested Key Points
                </span>
                <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                  {(activeQuestion.sampleAnswerPoints || []).map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <textarea
              rows={5}
              value={candidateResponse}
              onChange={(e) => {
                setCandidateResponse(e.target.value);
                if (submitError) setSubmitError('');
              }}
              placeholder="Write your structured response here (e.g., Technical internals, SQL trade-offs, or STAR: Situation, Task, Action, Result)..."
              className="ciq-input text-xs sm:text-sm leading-relaxed p-4"
            />

            {submitError && <StatusNotice tone="error">{submitError}</StatusNotice>}

            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {candidateResponse.split(/\s+/).filter(Boolean).length} words
              </span>

              <button
                type="button"
                onClick={handleSubmitResponse}
                disabled={isEvaluating}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold text-xs sm:text-sm transition-colors inline-flex items-center gap-2 shadow-sm"
              >
                {isEvaluating ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Evaluating Response...</span>
                  </>
                ) : !isAuthenticated ? (
                  <span>Submit for Simulated Evaluation</span>
                ) : aiAvailable ? (
                  <span>Submit for Gemini AI Feedback</span>
                ) : (
                  <span>Save Practice Answer (Static Mode)</span>
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 5. Feedback / Evaluation Card */}
      {submissionResult && activeQuestion && (
        <section aria-label="Practice Feedback" className="ciq-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800/90">
            <div className="flex items-center gap-4">
              {typeof submissionResult.aiScore === 'number' && (
                <ScoreRing score={submissionResult.aiScore} size={80} strokeWidth={7} label="Score" />
              )}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                  {submissionResult.evaluationMode === 'GEMINI_AI'
                    ? `Gemini AI Evaluation (${submissionResult.modelUsed || 'Gemini'})`
                    : submissionResult.evaluationMode === 'STATIC_PRACTICE'
                      ? 'Static Question Practice Mode'
                      : 'Demo Preview Feedback'}
                </span>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {typeof submissionResult.aiScore === 'number'
                    ? `${submissionResult.aiScore} / 100 · ${submissionResult.rating}`
                    : 'Answer Saved — Self-Review Checklist'}
                </h2>
              </div>
            </div>

            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {submissionResult.wordCount} words
              {submissionResult.practiceDurationSeconds > 0
                ? ` · ${formatDurationLabel(submissionResult.practiceDurationSeconds)}`
                : ''}
            </span>
          </div>

          {submissionResult.aiUnavailableNotice && (
            <StatusNotice tone="info">{submissionResult.aiUnavailableNotice}</StatusNotice>
          )}

          {submissionResult.feedbackSummary && (
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {submissionResult.feedbackSummary}
            </p>
          )}

          {(submissionResult.strengths?.length > 0 || submissionResult.improvements?.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 space-y-2.5">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Strengths</span>
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {submissionResult.strengths.map((str, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 space-y-2.5">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>Areas for Improvement</span>
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {submissionResult.improvements.map((imp, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
                      <span>{imp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/80 dark:bg-indigo-500/10 space-y-2.5">
            <h3 className="text-xs font-bold text-indigo-900 dark:text-indigo-200 uppercase tracking-wider">
              Reference Key Points &amp; Evaluation Criteria
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
              {(submissionResult.sampleAnswerPoints || activeQuestion.sampleAnswerPoints || []).map(
                (pt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                    <span>{pt}</span>
                  </li>
                )
              )}
            </ul>
            {activeQuestion.aiEvaluationCriteria?.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-1.5">
                {activeQuestion.aiEvaluationCriteria.map((c) => (
                  <span
                    key={c}
                    className="text-[11px] font-medium bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 rounded-full"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. Persisted Answer History */}
      {isAuthenticated && (
        <section aria-label="Answer History" className="ciq-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/80 dark:border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <History className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Your Answer History ({visibleHistory.length})
              </h2>
            </div>

            {activeQuestion && answerHistory.length > 0 && (
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={historyFilterCurrentOnly}
                  onChange={(e) => setHistoryFilterCurrentOnly(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 focus:ring-indigo-500"
                />
                <span>Show attempts for current question only</span>
              </label>
            )}
          </div>

          {visibleHistory.length === 0 ? (
            <p className="text-xs text-slate-600 dark:text-slate-400 py-2">
              No saved interview answers yet. Submit an answer above to build your persistent practice history.
            </p>
          ) : (
            <div className="space-y-3">
              {visibleHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800/90 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 text-[11px]">
                        {item.categoryLabel || item.category}
                      </span>
                      <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                        {item.evaluationMode === 'GEMINI_AI'
                          ? `Gemini AI · ${item.aiScore ?? '-'}%`
                          : 'Static Practice Mode'}
                      </span>
                      <span className="text-[11px] text-slate-600 dark:text-slate-400">
                        {item.wordCount} words &middot; {formatDateTime(item.submittedAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleLoadHistoryAnswer(item)}
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        Review / Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSubmission(item.id)}
                        aria-label="Delete submission"
                        className="p-1 text-slate-600 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-300 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs font-bold text-slate-900 dark:text-white">{item.questionText}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{item.answerText}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 7. Next Steps */}
      <section
        aria-label="Next Steps"
        className="ciq-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Next Steps</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Continue preparing across your roadmap, resume, and open roles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/career-roadmap"
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
            <span>Career Roadmap</span>
          </Link>

          <Link
            to="/resume-analyzer"
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
            <span>Resume Analyzer</span>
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
    </div>
  );
};
