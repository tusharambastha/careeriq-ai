import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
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
  Briefcase
} from 'lucide-react';

export const InterviewPrepPage = () => {
  const { interviewQuestions, addToast } = useApp();

  // Filter / setup states
  const [roleFilter, setRoleFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');

  // Question & session states
  const [selectedQuestionId, setSelectedQuestionId] = useState(
    interviewQuestions[0]?.id
  );
  const [practicedIds, setPracticedIds] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [candidateResponse, setCandidateResponse] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [aiEvaluation, setAiEvaluation] = useState(null);
  const [showSampleTips, setShowSampleTips] = useState(false);

  const uniqueRoles = useMemo(
    () => Array.from(new Set(interviewQuestions.map((q) => q.role))),
    [interviewQuestions]
  );

  const uniqueCategories = useMemo(
    () => Array.from(new Set(interviewQuestions.map((q) => q.category))),
    [interviewQuestions]
  );

  const uniqueDifficulties = useMemo(
    () => Array.from(new Set(interviewQuestions.map((q) => q.difficulty))),
    [interviewQuestions]
  );

  const filteredQuestions = useMemo(() => {
    return interviewQuestions.filter((q) => {
      const matchesRole = roleFilter === 'all' || q.role === roleFilter;
      const matchesCategory =
        categoryFilter === 'all' || q.category === categoryFilter;
      const matchesDifficulty =
        difficultyFilter === 'all' || q.difficulty === difficultyFilter;
      return matchesRole && matchesCategory && matchesDifficulty;
    });
  }, [interviewQuestions, roleFilter, categoryFilter, difficultyFilter]);

  const activeIndex = Math.max(
    0,
    filteredQuestions.findIndex((q) => q.id === selectedQuestionId)
  );
  const activeQuestion =
    filteredQuestions[activeIndex] || filteredQuestions[0] || null;

  // Keep selectedQuestionId valid when filters change
  useEffect(() => {
    if (
      filteredQuestions.length > 0 &&
      !filteredQuestions.some((q) => q.id === selectedQuestionId)
    ) {
      setSelectedQuestionId(filteredQuestions[0].id);
      setAiEvaluation(null);
      setCandidateResponse('');
      setShowSampleTips(false);
    }
  }, [filteredQuestions, selectedQuestionId]);

  // Timer simulation during recording
  useEffect(() => {
    let interval = null;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const formatTimer = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  const handleSelectQuestion = (questionId) => {
    setSelectedQuestionId(questionId);
    setAiEvaluation(null);
    setCandidateResponse('');
    setShowSampleTips(false);
    setIsRecording(false);
    setRecordingSeconds(0);
  };

  const handlePrevQuestion = () => {
    if (filteredQuestions.length <= 1) return;
    const prevIdx =
      (activeIndex - 1 + filteredQuestions.length) % filteredQuestions.length;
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
      addToast('Simulated practice timer started.', 'info');
    } else {
      setIsRecording(false);
      addToast('Simulated practice timer stopped.', 'info');
    }
  };

  const handleAutofillSampleAnswer = () => {
    if (!activeQuestion) return;
    setCandidateResponse(activeQuestion.sampleAnswerPoints.join(' '));
    addToast('Loaded sample key points into the answer field.', 'info');
  };

  const handleEvaluateResponse = () => {
    if (!activeQuestion) return;
    const trimmed = candidateResponse.trim();

    if (!trimmed) {
      addToast(
        'Please enter a response before submitting for simulated evaluation.',
        'warning'
      );
      return;
    }

    setIsEvaluating(true);
    setAiEvaluation(null);

    setTimeout(() => {
      const words = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
      const wordCount = words.length;
      const responseLower = trimmed.toLowerCase();

      // Match response terms against active question's sample answer points
      const matchedPoints = [];
      const missedPoints = [];

      activeQuestion.sampleAnswerPoints.forEach((point) => {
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
        activeQuestion.sampleAnswerPoints.length > 0
          ? matchedPoints.length / activeQuestion.sampleAnswerPoints.length
          : 0.5;
      const lengthScore = Math.min(1, wordCount / 45);
      const baseScore = Math.round(55 + coverageRatio * 30 + lengthScore * 15);
      const overallScore = Math.min(96, Math.max(52, baseScore));

      const criteriaList = activeQuestion.aiEvaluationCriteria || [
        'Technical Clarity',
        'Structured Explanation',
        'Trade-off Awareness'
      ];

      const metrics = criteriaList.map((criterion, idx) => {
        const offset = idx === 0 ? 2 : idx === 1 ? -2 : 0;
        const score = Math.min(98, Math.max(50, overallScore + offset));
        return {
          name: criterion,
          score,
          comment:
            score >= 80
              ? 'Well addressed with clear structure and relevant details.'
              : 'Consider expanding with specific examples or technical trade-offs.'
        };
      });

      const strengthsIdentified =
        matchedPoints.length > 0
          ? matchedPoints.map((pt) => `Covered key concept: ${pt}`)
          : [
              `Provided a ${wordCount}-word response addressing the prompt.`,
              'Attempted to structure ideas directly around the question.'
            ];

      const improvementOpportunities =
        missedPoints.length > 0
          ? missedPoints.map((pt) => `Consider adding: ${pt}`)
          : [
              'Include concrete metrics or measurable outcomes where relevant.',
              'Summarize key trade-offs clearly at the end of your answer.'
            ];

      const rating =
        overallScore >= 85
          ? 'Strong Response'
          : overallScore >= 72
          ? 'Good Foundation'
          : 'Needs More Detail';

      setIsEvaluating(false);
      setPracticedIds((prev) =>
        prev.includes(activeQuestion.id) ? prev : [...prev, activeQuestion.id]
      );
      setAiEvaluation({
        overallScore,
        rating,
        wordCount,
        metrics,
        strengthsIdentified,
        improvementOpportunities
      });
      addToast('Simulated evaluation complete.', 'success');
    }, 1000);
  };

  const sessionProgressPct =
    interviewQuestions.length > 0
      ? Math.round((practicedIds.length / interviewQuestions.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Interview Preparation
              </h1>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Simulated Practice
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-1">
              Practice system design, technical architecture, and behavioral (STAR) interview questions.
            </p>
            <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>
                Note: Audio timing and answer evaluation are simulated locally in this frontend demo.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 2. Preparation Overview */}
      <section
        aria-label="Preparation Overview"
        className="bg-white rounded-xl border border-slate-200 p-5"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-center">
          <div>
            <span className="text-xs text-slate-500 block">Questions Practiced</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">
              {practicedIds.length} / {interviewQuestions.length}
            </span>
          </div>

          <div>
            <span className="text-xs text-slate-500 block">Available Categories</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">
              {uniqueCategories.length}
            </span>
          </div>

          <div>
            <span className="text-xs text-slate-500 block">Current Question</span>
            <span className="text-xl font-bold text-blue-700 mt-0.5 block">
              {filteredQuestions.length > 0
                ? `${activeIndex + 1} of ${filteredQuestions.length}`
                : '0 of 0'}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Session Progress</span>
              <span className="font-semibold text-slate-900">{sessionProgressPct}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all"
                style={{ width: `${sessionProgressPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Practice Setup */}
      <section
        aria-label="Practice Setup"
        className="bg-white rounded-xl border border-slate-200 p-4 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="prep-role-filter"
              className="block text-[11px] font-medium text-slate-500 mb-1"
            >
              Job Role
            </label>
            <select
              id="prep-role-filter"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 font-medium text-slate-800"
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
            <label
              htmlFor="prep-category-filter"
              className="block text-[11px] font-medium text-slate-500 mb-1"
            >
              Interview Category
            </label>
            <select
              id="prep-category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 font-medium text-slate-800"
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
            <label
              htmlFor="prep-difficulty-filter"
              className="block text-[11px] font-medium text-slate-500 mb-1"
            >
              Difficulty Level
            </label>
            <select
              id="prep-difficulty-filter"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 font-medium text-slate-800"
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

        {(roleFilter !== 'all' ||
          categoryFilter !== 'all' ||
          difficultyFilter !== 'all') && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-500">
              Showing {filteredQuestions.length} matching question
              {filteredQuestions.length === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-blue-600 hover:underline font-medium"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* 4. Question Practice */}
      {!activeQuestion ? (
        <section className="bg-white rounded-xl border border-slate-200 p-8 text-center">
          <p className="text-sm font-semibold text-slate-900">
            No questions match the selected filters
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Reset filters to view all available practice questions.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <section
          aria-label="Question Practice"
          className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5"
        >
          {/* Question Header & Navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {activeQuestion.category}
              </span>
              <span
                className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                  activeQuestion.difficulty === 'Hard'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {activeQuestion.difficulty}
              </span>
              <span className="text-xs text-slate-500">{activeQuestion.role}</span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handlePrevQuestion}
                disabled={filteredQuestions.length <= 1}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50 inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <span className="text-slate-600 font-medium px-1">
                {activeIndex + 1} / {filteredQuestions.length}
              </span>
              <button
                type="button"
                onClick={handleNextQuestion}
                disabled={filteredQuestions.length <= 1}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50 inline-flex items-center gap-1"
              >
                <span>Next Question</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Question Text */}
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
              {activeQuestion.question}
            </h2>
          </div>

          {/* Context & STAR Guidance */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1.5">
            <div className="font-semibold text-slate-800 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Context & Guidance</span>
            </div>
            <p className="text-slate-600 leading-relaxed">{activeQuestion.starContext}</p>
          </div>

          {/* Answer Input Controls */}
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleRecord}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                    isRecording
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {isRecording ? (
                    <MicOff className="w-3.5 h-3.5" />
                  ) : (
                    <Mic className="w-3.5 h-3.5" />
                  )}
                  <span>{isRecording ? 'Stop Practice Timer' : 'Start Practice Timer'}</span>
                </button>

                {isRecording && (
                  <span className="text-xs font-mono font-semibold text-rose-700 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {formatTimer(recordingSeconds)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setShowSampleTips((prev) => !prev)}
                  className="text-slate-600 hover:text-slate-900 font-medium hover:underline"
                >
                  {showSampleTips ? 'Hide Key Points' : 'Show Key Points'}
                </button>
                <button
                  type="button"
                  onClick={handleAutofillSampleAnswer}
                  className="text-blue-600 hover:text-blue-700 font-semibold hover:underline"
                >
                  Fill Sample Answer
                </button>
              </div>
            </div>

            {showSampleTips && (
              <div className="p-3.5 rounded-lg bg-blue-50/50 border border-blue-200 text-xs space-y-1.5">
                <span className="font-semibold text-blue-900 block">
                  Suggested Answer Key Points
                </span>
                <ul className="space-y-1 text-slate-700">
                  {activeQuestion.sampleAnswerPoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <textarea
              rows={5}
              value={candidateResponse}
              onChange={(e) => setCandidateResponse(e.target.value)}
              placeholder="Write your structured response here (e.g., Situation, Task, Action, Result, or Architecture Trade-offs)..."
              className="w-full p-3.5 text-xs border border-slate-300 rounded-lg focus:border-blue-600 bg-white text-slate-900 leading-relaxed"
            />

            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-xs text-slate-500">
                {candidateResponse.split(/\s+/).filter(Boolean).length} words
              </span>

              <button
                type="button"
                onClick={handleEvaluateResponse}
                disabled={isEvaluating}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-xs transition-colors inline-flex items-center gap-2"
              >
                {isEvaluating ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Evaluating Response...</span>
                  </>
                ) : (
                  <span>Submit for Simulated Evaluation</span>
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 5. Feedback */}
      {aiEvaluation && activeQuestion && (
        <section
          aria-label="Simulated Evaluation Feedback"
          className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700 block">
                Simulated Evaluation Feedback
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                Score: {aiEvaluation.overallScore} / 100 · {aiEvaluation.rating}
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              Evaluated {aiEvaluation.wordCount} words
            </span>
          </div>

          {/* Rubric Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {aiEvaluation.metrics.map((m) => (
              <div
                key={m.name}
                className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900">{m.name}</span>
                  <span className="font-bold text-blue-700">{m.score}%</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full" style={{ width: `${m.score}%` }} />
                </div>
                <p className="text-xs text-slate-600">{m.comment}</p>
              </div>
            ))}
          </div>

          {/* Strengths & Areas for Improvement */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2">
              <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Strengths</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {aiEvaluation.strengthsIdentified.map((str, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2">
              <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>Areas for Improvement</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {aiEvaluation.improvementOpportunities.map((imp, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Suggested Answer Key Points */}
          <div className="p-4 rounded-lg border border-blue-200 bg-blue-50/40 space-y-2">
            <h3 className="text-xs font-semibold text-blue-900 uppercase tracking-wider">
              Suggested Key Points
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {activeQuestion.sampleAnswerPoints.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 6. Next Steps */}
      <section
        aria-label="Next Steps"
        className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Next Steps</h2>
          <p className="text-xs text-slate-500">
            Continue preparing across your roadmap, resume, and open roles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/career-roadmap"
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5 text-slate-500" />
            <span>Career Roadmap</span>
          </Link>

          <Link
            to="/resume-analyzer"
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            <span>Resume Analyzer</span>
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
