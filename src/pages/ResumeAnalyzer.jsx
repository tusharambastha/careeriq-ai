import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { analyzeResumePdf, fetchResumeHistory } from '../services/resumeApi';
import { buildPortalLinksForResume } from '../utils/jobPortalLinks';
import {
  ScoreRing,
  ProgressBar,
  StatusNotice,
  SectionHeading,
} from '../components/ui/DesignSystem';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Trash2,
  Briefcase,
  Compass,
  ArrowRight,
  Sparkles,
  FileCheck2,
  ExternalLink,
  Search,
  History,
  ChevronRight,
  Lock,
} from 'lucide-react';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const PROCESS_STEPS = [
  {
    number: 1,
    title: 'Upload Your PDF Resume',
    description: 'Select or drop a text-based PDF resume up to 5 MB.',
  },
  {
    number: 2,
    title: 'Extract & Parse Text',
    description: 'Spring Boot extracts structured text cleanly via Apache PDFBox.',
  },
  {
    number: 3,
    title: 'Add Target Job Description',
    description: 'Optionally paste a role description for tailored keyword alignment.',
  },
  {
    number: 4,
    title: 'Review AI Insights & Score',
    description: 'Inspect score breakdown, strengths, weak areas, and 5 actionable edits.',
  },
];

export const ResumeAnalyzer = () => {
  const { authToken, canUseLiveApi, addToast } = useApp();

  const [selectedFile, setSelectedFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileError, setFileError] = useState('');
  const [apiError, setApiError] = useState('');

  const [jobDescription, setJobDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysisPhase, setAnalysisPhase] = useState('');

  const [analysisResult, setAnalysisResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [copiedFixIndex, setCopiedFixIndex] = useState(null);
  const [activeReportTab, setActiveReportTab] = useState('all');

  const fileInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    if (!canUseLiveApi) {
      setHistory([]);
      return undefined;
    }

    const loadHistory = async () => {
      setIsLoadingHistory(true);
      try {
        const items = await fetchResumeHistory(authToken);
        if (!cancelled) {
          setHistory(items);
        }
      } catch {
        // Keep history silent on initial load if offline
      } finally {
        if (!cancelled) {
          setIsLoadingHistory(false);
        }
      }
    };

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [canUseLiveApi, authToken]);

  const formatFileSize = (bytes) => {
    if (!bytes && bytes !== 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatTimestamp = (iso) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  const validateAndSelectFile = (file) => {
    setFileError('');
    setApiError('');
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.pdf')) {
      const msg = 'Only PDF files (.pdf) are supported.';
      setFileError(msg);
      addToast(msg, 'error');
      return;
    }

    if (file.size === 0) {
      const msg = 'The selected PDF file is empty.';
      setFileError(msg);
      addToast(msg, 'error');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      const msg = 'File exceeds the 5 MB limit. Please upload a smaller PDF.';
      setFileError(msg);
      addToast(msg, 'error');
      return;
    }

    setSelectedFile(file);
    addToast(`Selected "${file.name}". Click "Analyze Resume" when ready.`, 'info');
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer ? e.dataTransfer.files : null;
    if (files && files.length > 0) {
      validateAndSelectFile(files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndSelectFile(files[0]);
    }
    e.target.value = '';
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setFileError('');
    setApiError('');
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAnalyzeResume = async () => {
    setFileError('');
    setApiError('');

    if (!selectedFile) {
      const msg = 'Please select a PDF resume file first.';
      setFileError(msg);
      addToast(msg, 'warning');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setAnalysisPhase('Uploading PDF to server...');

    try {
      const result = await analyzeResumePdf({
        file: selectedFile,
        jobDescription,
        token: authToken,
        onUploadProgress: (pct) => {
          setUploadProgress(pct);
          if (pct >= 100) {
            setAnalysisPhase('Extracting PDF text and running Gemini AI review...');
          }
        },
      });

      setAnalysisResult(result);
      setActiveReportTab('all');
      setHistory((prev) => [result, ...prev.filter((item) => item.id !== result.id)].slice(0, 10));
      addToast('Resume analysis complete and saved to your history.', 'success');
    } catch (err) {
      const message = err.message || 'Resume analysis failed.';
      setApiError(message);
      addToast(message, 'error');
    } finally {
      setIsUploading(false);
      setAnalysisPhase('');
    }
  };

  const handleCopyFix = (idx, text) => {
    navigator.clipboard.writeText(text);
    setCopiedFixIndex(idx);
    addToast('Suggestion copied to clipboard.', 'success');
    setTimeout(() => setCopiedFixIndex(null), 2000);
  };

  const jdWordCount = jobDescription.trim()
    ? jobDescription.trim().split(/\s+/).length
    : 0;

  const activeStepNumber = analysisResult
    ? 4
    : selectedFile && jobDescription.trim()
      ? 3
      : selectedFile
        ? 2
        : 1;

  const scoreQualityLabel =
    !analysisResult
      ? ''
      : analysisResult.score >= 85
        ? 'Strong ATS Fit'
        : analysisResult.score >= 70
          ? 'Competitive Draft'
          : 'Needs Optimization';

  return (
    <div className="space-y-9">
      {/* 1. Dark Linear Hero & PDF Dropzone */}
      <section className="rounded-2xl bg-gradient-to-br from-indigo-50/90 via-white to-slate-50 dark:from-[#131C36] dark:via-[#0F1629] dark:to-[#0B101E] border border-indigo-200/80 dark:border-indigo-500/20 px-5 py-8 sm:px-8 sm:py-10 lg:px-10 shadow-card">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 mb-4"
        >
          <Link to="/dashboard" className="hover:text-indigo-700 dark:hover:text-indigo-300 font-medium">
            Dashboard
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-slate-800 dark:text-slate-200 font-semibold">AI Resume Checker</span>
        </nav>

        <div className="max-w-3xl mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            AI Resume &amp; ATS Checker
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Evaluate resume readiness with Apache PDFBox &amp; Gemini AI
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
            Upload your PDF resume for real text extraction and structured Gemini evaluation—receive an explainable score, detected skills, strengths, gaps, and 5 targeted fixes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Stepper */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              How CareerIQ Checks Your Resume
            </h2>

            <ol className="space-y-3">
              {PROCESS_STEPS.map((step) => {
                const isCompleted = activeStepNumber > step.number;
                const isCurrent = activeStepNumber === step.number;

                return (
                  <li
                    key={step.number}
                    className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all ${
                      isCurrent
                        ? 'bg-slate-50 dark:bg-[#090D18] border-indigo-300 dark:border-indigo-500/40 shadow-subtle'
                        : 'bg-slate-50/80 dark:bg-[#090D18]/60 border-slate-200/80 dark:border-slate-800/80'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isCompleted
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                          : isCurrent
                            ? 'bg-indigo-600 text-white border border-indigo-400/30'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {isCompleted ? <Check className="w-4 h-4" /> : step.number}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{step.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right Dark Dropzone Card */}
          <div className="lg:col-span-7">
            <div className="bg-slate-50/90 dark:bg-[#090D18]/90 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-card p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Upload Your Resume</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    PDF format (.pdf) &middot; Max 5 MB
                  </p>
                </div>

                {selectedFile && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    {isUploading ? 'Processing...' : 'PDF Ready'}
                  </span>
                )}
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleFileDrop}
                className={`rounded-2xl border-2 border-dashed p-8 sm:p-10 text-center transition-all ${
                  dragOver
                    ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-500/15'
                    : 'border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0D1322] hover:border-indigo-400 dark:hover:border-indigo-500/50'
                }`}
              >
                {isUploading ? (
                  <div className="py-5 flex flex-col items-center justify-center space-y-3.5 max-w-sm mx-auto">
                    <div className="w-10 h-10 rounded-full border-2 border-indigo-200 dark:border-indigo-500/30 border-t-indigo-400 animate-spin" />
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {analysisPhase || 'Analyzing Resume...'}
                    </p>
                    <div className="w-full space-y-1.5">
                      <ProgressBar value={uploadProgress} tone="violet" />
                      <p className="text-xs text-indigo-700 dark:text-indigo-300 font-semibold">
                        Upload progress: {uploadProgress}%
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <UploadCloud className="w-7 h-7" />
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        Drop your PDF resume here, or browse from your device
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Digital <span className="font-semibold text-slate-800 dark:text-slate-200">.pdf</span> resumes up to 5 MB &middot; Searchable text layer required
                      </p>
                    </div>

                    <label className="cursor-pointer inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-sm font-semibold border border-indigo-400/30 shadow-subtle transition-all">
                      <UploadCloud className="w-4 h-4" />
                      <span>Upload Your Resume</span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,application/pdf"
                        className="hidden"
                        onChange={handleFileInputChange}
                      />
                    </label>

                    <div className="pt-1 flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        Privacy first &middot; Parsed via Apache PDFBox &amp; evaluated with Gemini AI (no login required)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {selectedFile && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {formatFileSize(selectedFile.size)} &middot; PDF Document
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={handleClearFile}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-300 bg-slate-50 dark:bg-[#090D18] hover:bg-rose-50 dark:hover:bg-rose-500/15 border border-slate-200 dark:border-slate-800 hover:border-rose-200 dark:border-rose-500/30 transition-colors self-start sm:self-center shrink-0 disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              )}

              {fileError && <StatusNotice tone="error">{fileError}</StatusNotice>}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Target Job Description */}
      <section aria-label="Target Job Description" className="ciq-card p-6 sm:p-8 space-y-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
              Step 3 &middot; Optional Context
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Add Your Target Job Description</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            {selectedFile
              ? `PDF "${selectedFile.name}" is ready. Paste a target job description to tailor keyword alignment, or run a general ATS review.`
              : 'Upload a PDF resume above, optionally paste a target job posting below, and start the AI review.'}
          </p>
        </div>

        <div>
          <label htmlFor="job-description-input" className="sr-only">
            Target Job Description
          </label>
          <textarea
            id="job-description-input"
            rows={4}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste target responsibilities, required frameworks, tools, and qualifications..."
            className="ciq-input text-sm p-4"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {jdWordCount > 0
                ? `${jdWordCount} words included for role alignment`
                : 'Leave blank for a comprehensive general ATS & impact check.'}
            </p>

            <button
              type="button"
              disabled={isUploading}
              onClick={handleAnalyzeResume}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold border border-indigo-400/30 shadow-subtle transition-all disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isUploading ? 'Analyzing...' : 'Analyze Resume'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {apiError && (
          <StatusNotice tone="error" title="Unable to complete AI resume analysis">
            {apiError}
          </StatusNotice>
        )}
      </section>

      {/* 3. Analysis Results Split View */}
      {analysisResult && (
        <section aria-label="Resume Quality Report" className="space-y-6">
          <SectionHeading
            eyebrow="Diagnostic Report"
            title="Resume Evaluation Results"
            subtitle={`Evaluated for ${analysisResult.fileName} (${analysisResult.wordCount} words)`}
            action={
              <div className="bg-slate-50 dark:bg-[#090D18] p-1 rounded-xl border border-slate-200 dark:border-slate-800 inline-flex text-xs">
                {[
                  { id: 'all', label: 'Full Report' },
                  { id: 'fixes', label: `Fixes (${analysisResult.concreteFixes?.length || 0})` },
                  { id: 'skills', label: `Skills (${analysisResult.skillsDetected?.length || 0})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveReportTab(tab.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                      activeReportTab === tab.id
                        ? 'bg-indigo-600 text-white shadow-subtle'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 ciq-card p-6 space-y-5 lg:sticky lg:top-20">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Overall Score
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
                  {analysisResult.modelUsed}
                </span>
              </div>

              <div className="flex items-center gap-5 py-2">
                <ScoreRing score={analysisResult.score} size={108} strokeWidth={8} label="/ 100" />
                <div className="space-y-1.5 min-w-0">
                  <span
                    className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                      analysisResult.score >= 80
                        ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                        : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30'
                    }`}
                  >
                    {scoreQualityLabel}
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{analysisResult.fileName}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {analysisResult.wordCount} extracted words
                  </p>
                </div>
              </div>

              <ProgressBar
                value={analysisResult.score}
                tone={analysisResult.score >= 80 ? 'emerald' : 'violet'}
              />

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-indigo-200/80 dark:border-indigo-500/20 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1">
                <span className="font-bold text-slate-900 dark:text-white block">How this score was calculated</span>
                <p>{analysisResult.scoreExplanation}</p>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/25">
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 block">
                    Strengths
                  </span>
                  <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {analysisResult.strengths?.length || 0}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25">
                  <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 block">
                    Gaps Spotted
                  </span>
                  <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {analysisResult.weaknesses?.length || 0}
                  </span>
                </div>
              </div>
            </aside>

            <div className="lg:col-span-8 space-y-6">
              {activeReportTab !== 'fixes' && (
                <div className="ciq-card p-6 space-y-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">Overall Impression</h3>
                      {analysisResult.analyzedAt && (
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          Analyzed {formatTimestamp(analysisResult.analyzedAt)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {analysisResult.overallImpression}
                    </p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      Skills Detected ({analysisResult.skillsDetected?.length || 0})
                    </h4>
                    {analysisResult.skillsDetected && analysisResult.skillsDetected.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {analysisResult.skillsDetected.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-900 dark:text-indigo-200 px-3 py-1 rounded-full border border-indigo-200 dark:border-indigo-500/30"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                            <span>{skill}</span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400">No explicit skills list extracted.</p>
                    )}

                    {(() => {
                      const portalLinks = buildPortalLinksForResume({
                        skillsDetected: analysisResult.skillsDetected,
                        jobDescription,
                      });
                      return (
                        <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                <Search className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                                <span>Live Job Portal Search Links</span>
                              </h4>
                              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                                Search jobs using extracted keywords ({portalLinks.combinedQuery}) directly on LinkedIn and Naukri.com.
                              </p>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap shrink-0">
                              <a
                                href={portalLinks.linkedInCombinedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-semibold shadow-subtle transition-colors"
                              >
                                <span>Search LinkedIn</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                              <a
                                href={portalLinks.naukriCombinedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-subtle transition-colors"
                              >
                                <span>Search Naukri.com</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>

                          {portalLinks.keywordLinks.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                              {portalLinks.keywordLinks.slice(0, 6).map((item) => (
                                <div
                                  key={item.keyword}
                                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800 text-xs"
                                >
                                  <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                    {item.keyword}
                                  </span>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <a
                                      href={item.linkedInUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 font-semibold text-[11px] hover:underline"
                                    >
                                      LinkedIn
                                    </a>
                                    <a
                                      href={item.naukriUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 font-semibold text-[11px] hover:underline"
                                    >
                                      Naukri
                                    </a>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {activeReportTab === 'all' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="ciq-card p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">Strengths</h3>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                        Passed
                      </span>
                    </div>
                    <ul className="space-y-3">
                      {(analysisResult.strengths || []).map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="ciq-card p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">Missing or Weak Areas</h3>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                        Improve
                      </span>
                    </div>
                    <ul className="space-y-3">
                      {(analysisResult.weaknesses || []).map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                        >
                          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeReportTab !== 'skills' && (
                <div className="ciq-card p-6 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      5 Concrete Improvement Suggestions
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      High-leverage edits generated from your actual resume text.
                    </p>
                  </div>

                  <ol className="space-y-3">
                    {(analysisResult.concreteFixes || []).map((fix, idx) => {
                      const isCopied = copiedFixIndex === idx;
                      return (
                        <li
                          key={idx}
                          className="flex items-start justify-between gap-3 p-4 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800"
                        >
                          <div className="flex items-start gap-3">
                            <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{fix}</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyFix(idx, fix)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#0F1629] border border-slate-300 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500/40 text-xs font-semibold text-indigo-700 dark:text-indigo-300 shrink-0 transition-colors"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span className="text-emerald-700 dark:text-emerald-300">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 4. Saved Analysis History */}
      {canUseLiveApi && (
        <section aria-label="Analysis History" className="ciq-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <History className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Resume Analyses</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Click any saved evaluation to reopen its report
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {isLoadingHistory ? 'Loading...' : `${history.length} saved`}
            </span>
          </div>

          {history.length === 0 ? (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              No saved resume analyses yet. Upload a PDF above to create your first saved report.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {history.map((item) => {
                const isSelected = analysisResult?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAnalysisResult(item)}
                    className={`text-left p-4 rounded-xl border transition-all space-y-2 ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-400 dark:border-indigo-500/50 shadow-subtle'
                        : 'bg-slate-50 dark:bg-[#090D18] border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/35 hover:bg-indigo-50/70 dark:hover:bg-[#11192E]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.fileName}</span>
                      <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-500/30 shrink-0">
                        {item.score}/100
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {item.wordCount} words &middot; {formatTimestamp(item.analyzedAt)}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 5. Next Steps */}
      <section
        aria-label="Next Actions"
        className="ciq-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Continue Your Career Preparation</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Apply your updated skill profile to job matching or track growth milestones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/jobs"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 border border-indigo-400/25 shadow-subtle"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Explore Matching Jobs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            to="/career-roadmap"
            className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#090D18] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
            <span>View Career Roadmap</span>
          </Link>
        </div>
      </section>
    </div>
  );
};
