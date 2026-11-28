import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  MessageSquare,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  Send,
  HelpCircle,
  Award,
  ChevronRight,
  Flame,
  FileCheck
} from 'lucide-react';
import { Badge } from '../components/Badge';

export const InterviewPrepPage = () => {
  const { interviewQuestions, addToast } = useApp();
  const [selectedQuestionId, setSelectedQuestionId] = useState(interviewQuestions[0]?.id);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [candidateResponse, setCandidateResponse] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [aiEvaluation, setAiEvaluation] = useState(null);

  const activeQuestion =
    interviewQuestions.find((q) => q.id === selectedQuestionId) || interviewQuestions[0];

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
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleRecord = () => {
    if (!isRecording) {
      setIsRecording(true);
      setRecordingSeconds(0);
      addToast('Simulated audio microphone active. Speaking / answering...', 'info');
    } else {
      setIsRecording(false);
      addToast('Simulated recording stopped. Ready for evaluation.', 'info');
    }
  };

  const handleAutofillSampleAnswer = () => {
    setCandidateResponse(
      "To build this low-latency collaborative editor, I would employ a Conflict-free Replicated Data Type (CRDT) architecture, specifically state-based CRDTs using Yjs over WebSockets. Each keystroke applies locally to an IndexedDB persistence tier immediately for zero-perceived latency (optimistic UI). Across the wire, updates are debounced and transmitted as binary delta vectors. In an offline partition, edits continue queuing in IndexedDB, and on reconnect, state vectors reconcile automatically without centralized locks. We also enforce a 50ms latency budget with edge SSE fallbacks."
    );
    addToast('Loaded high-scoring Staff Engineer sample response!', 'info');
  };

  const handleEvaluateResponse = () => {
    if (!candidateResponse.trim()) {
      addToast('Please type or record a response before requesting AI feedback.', 'warning');
      return;
    }

    setIsEvaluating(true);
    setAiEvaluation(null);

    setTimeout(() => {
      setIsEvaluating(false);
      setAiEvaluation({
        overallScore: 92,
        rating: 'Staff Level Readiness',
        metrics: [
          { name: 'Technical Depth & Architecture', score: 94, comment: 'Strong choice of CRDTs and binary delta vector synchronization.' },
          { name: 'STAR Framework & Structure', score: 88, comment: 'Clear delineation of offline edge cases and reconciliation pipelines.' },
          { name: 'Executive Communication & Clarity', score: 93, comment: 'Direct, jargon-accurate, and avoids rambling filler language.' }
        ],
        strengthsIdentified: [
          'Correctly distinguished between CRDTs and centralized Operational Transformation for offline tolerance.',
          'Addressed browser client storage using IndexedDB for zero-latency optimistic updates.',
          'Quantified latency budgets (< 50ms) and WebSocket fallback strategies.'
        ],
        improvementOpportunities: [
          'Consider mentioning memory garbage collection for CRDT deletion tombstone bloat over long editing sessions.',
          'Could explicitly touch upon user presence indicators (remote cursor awareness).'
        ]
      });
      addToast('AI Diagnostic evaluation generated!', 'success');
    }, 1800);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              AI Interview Preparation & STAR Simulator
            </h1>
            <Badge variant="indigo" size="sm">Real-time Rubric Scoring</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Practice high-stakes system architecture and leadership behavioral questions with instant simulated AI feedback.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="success" size="md">
            <Flame className="w-3.5 h-3.5 mr-1" />
            4 Day Practice Streak
          </Badge>
        </div>
      </div>

      {/* Main Split Layout: Question Bank & Interactive Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Question Bank (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/90 p-4 shadow-card space-y-3">
          <div className="px-2 py-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Curated Question Bank ({interviewQuestions.length})
            </h3>
            <p className="text-[11px] text-slate-400">Benchmarked for Senior & Staff engineering loops</p>
          </div>

          <div className="space-y-2">
            {interviewQuestions.map((q) => {
              const isSelected = activeQuestion.id === q.id;
              return (
                <div
                  key={q.id}
                  onClick={() => {
                    setSelectedQuestionId(q.id);
                    setAiEvaluation(null);
                    setCandidateResponse('');
                  }}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/40 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="font-semibold text-slate-700">{q.category}</span>
                    <Badge variant={q.difficulty === 'Hard' ? 'danger' : 'warning'} size="sm">
                      {q.difficulty}
                    </Badge>
                  </div>
                  <p className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                    {q.question}
                  </p>
                  <div className="mt-2 text-[10px] text-slate-500 flex items-center justify-between">
                    <span>{q.role}</span>
                    <span className="text-indigo-600 font-semibold">Select Drill &rarr;</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Live Simulator Workspace (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Active Question Banner */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-md">
                {activeQuestion.category} &bull; {activeQuestion.difficulty}
              </span>
              <span className="text-xs text-slate-500 font-medium">{activeQuestion.role}</span>
            </div>

            <h2 className="text-lg font-bold text-slate-900 leading-relaxed">
              {activeQuestion.question}
            </h2>

            {/* Context & Key Talking Points Box */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                <span>Interviewer Context & STAR Guidance:</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{activeQuestion.starContext}</p>
            </div>

            {/* Interactive Recording / Response Box */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleToggleRecord}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      isRecording
                        ? 'bg-rose-600 text-white animate-pulse'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    <span>{isRecording ? 'Stop Recording' : 'Simulate Audio Mode'}</span>
                  </button>

                  {isRecording && (
                    <span className="text-xs font-mono font-bold text-rose-600 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatTimer(recordingSeconds)}
                    </span>
                  )}
                </div>

                <button
                  onClick={handleAutofillSampleAnswer}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold hover:underline"
                >
                  Autofill Staff Benchmark Answer
                </button>
              </div>

              <textarea
                rows={5}
                value={candidateResponse}
                onChange={(e) => setCandidateResponse(e.target.value)}
                placeholder="Type or dictate your structured response (Situation, Task, Action, Result, or Architecture Trade-offs)..."
                className="w-full p-3.5 text-xs border border-slate-300 rounded-xl focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 bg-white leading-relaxed"
              />

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-400">
                  {candidateResponse.split(/\s+/).filter(Boolean).length} words
                </span>

                <button
                  onClick={handleEvaluateResponse}
                  disabled={isEvaluating}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-2"
                >
                  {isEvaluating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Scoring Rubric Dimensions...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Submit for AI Evaluation</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* AI Diagnostic Report (Conditional on Evaluation) */}
          {aiEvaluation && (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card space-y-5 animate-in slide-in-from-bottom-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Overall Score: {aiEvaluation.overallScore} / 100
                    </h3>
                    <p className="text-xs text-emerald-600 font-semibold">{aiEvaluation.rating}</p>
                  </div>
                </div>
                <Badge variant="success" size="sm">Passed Technical Bar</Badge>
              </div>

              {/* Rubric Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {aiEvaluation.metrics.map((m) => (
                  <div key={m.name} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-800">{m.name}</span>
                      <span className="font-extrabold text-indigo-600">{m.score}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mb-2">
                      <div className="bg-indigo-600 h-full" style={{ width: `${m.score}%` }} />
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{m.comment}</p>
                  </div>
                ))}
              </div>

              {/* Strengths and Growth Areas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/40">
                  <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Key Strengths Observed
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {aiEvaluation.strengthsIdentified.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl border border-amber-100 bg-amber-50/40">
                  <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    Refinement Suggestions
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {aiEvaluation.improvementOpportunities.map((imp, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
