import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  RefreshCw,
  Trash2,
  Briefcase,
  Compass,
  Info,
  ArrowRight
} from 'lucide-react';

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ResumeAnalyzer = () => {
  const {
    resumeData,
    isAnalyzingResume,
    analyzeStep,
    simulateResumeUpload,
    addToast
  } = useApp();

  const [copiedBulletId, setCopiedBulletId] = useState(null);
  const [selectedTargetRole, setSelectedTargetRole] = useState(
    resumeData.targetRole || 'Senior / Staff Full-Stack Engineer'
  );
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isCleared, setIsCleared] = useState(false);
  const [fileError, setFileError] = useState('');

  const fileInputRef = useRef(null);

  const overallScore =
    resumeData.scoreBreakdown && resumeData.scoreBreakdown.length > 0
      ? Math.round(
          resumeData.scoreBreakdown.reduce((sum, item) => sum + item.score, 0) /
            resumeData.scoreBreakdown.length
        )
      : resumeData.atsCompatibilityScore;

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const validateAndProcessFile = (file) => {
    setFileError('');
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

    if (!hasValidExt) {
      const msg = 'Unsupported file format. Please upload a PDF, DOCX, or TXT file.';
      setFileError(msg);
      addToast(msg, 'error');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      const msg = 'File exceeds the 5 MB size limit. Please choose a smaller file.';
      setFileError(msg);
      addToast(msg, 'error');
      return;
    }

    setUploadedFile(file);
    setIsCleared(false);
    simulateResumeUpload(file);
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer ? e.dataTransfer.files : e.target.files;
    if (files && files.length > 0) {
      validateAndProcessFile(files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndProcessFile(files[0]);
    }
    e.target.value = '';
  };

  const handleAnalyzeAction = () => {
    setFileError('');
    setIsCleared(false);
    simulateResumeUpload(uploadedFile || null);
  };

  const handleClearResume = () => {
    setUploadedFile(null);
    setFileError('');
    setIsCleared(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    addToast('Resume preview cleared. Upload a file or run sample analysis.', 'info');
  };

  const handleCopyBullet = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedBulletId(id);
    addToast('Optimized bullet copied to clipboard!', 'success');
    setTimeout(() => setCopiedBulletId(null), 2500);
  };

  const activeFileName = uploadedFile ? uploadedFile.name : resumeData.fileName;
  const activeFileSize = uploadedFile
    ? formatFileSize(uploadedFile.size)
    : resumeData.fileSize;

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Resume Analyzer
              </h1>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Simulated Demo
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Review your resume structure, ATS compatibility score, extracted skills, and phrasing suggestions.
            </p>
            <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>
                Note: Results are simulated locally using sample evaluation logic while no backend AI API is connected.
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="target-role-select" className="text-xs font-medium text-slate-600">
              Target Role:
            </label>
            <select
              id="target-role-select"
              value={selectedTargetRole}
              onChange={(e) => setSelectedTargetRole(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:border-blue-600"
            >
              <option>Senior / Staff Full-Stack Engineer</option>
              <option>Lead Frontend Architect</option>
              <option>Staff Distributed Systems Engineer</option>
              <option>AI Application Engineer</option>
            </select>
          </div>
        </div>
      </section>

      {/* 2. Resume Upload Section */}
      <section
        aria-label="Resume Upload"
        className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Upload Resume</h2>
            <p className="text-xs text-slate-500">
              Supported formats: PDF, DOCX, TXT · Maximum file size: 5 MB
            </p>
          </div>

          {!isCleared && !isAnalyzingResume && (
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-slate-700">
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                <span className="font-medium truncate max-w-[180px] sm:max-w-[260px]">
                  {activeFileName}
                </span>
                {activeFileSize && <span className="text-slate-400">({activeFileSize})</span>}
              </span>
              <span className="text-emerald-700 font-medium">
                Analyzed {resumeData.analyzedAt}
              </span>
            </div>
          )}
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleFileDrop}
          className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
            dragOver
              ? 'border-blue-500 bg-blue-50/40'
              : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
          }`}
        >
          {isAnalyzingResume ? (
            <div className="py-4 flex flex-col items-center justify-center space-y-2.5">
              <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin" />
              <p className="text-sm font-semibold text-slate-900">Analyzing Resume...</p>
              <p className="text-xs text-blue-700 font-medium">{analyzeStep}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center">
                <UploadCloud className="w-5 h-5" />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Drag and drop your resume here, or browse files
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  PDF, DOCX, or TXT up to 5 MB
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <label className="cursor-pointer px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition-colors">
                  <span>Browse Files</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    className="hidden"
                    onChange={handleFileInputChange}
                  />
                </label>

                <button
                  type="button"
                  onClick={handleAnalyzeAction}
                  className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold text-xs rounded-lg transition-colors inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                  <span>{isCleared ? 'Run Sample Analysis' : 'Re-analyze Resume'}</span>
                </button>

                {!isCleared && (
                  <button
                    type="button"
                    onClick={handleClearResume}
                    className="px-3.5 py-2 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-200 hover:border-rose-200 font-medium text-xs rounded-lg transition-colors inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear Resume</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {fileError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 flex items-center gap-2 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{fileError}</span>
          </div>
        )}
      </section>

      {/* 3. Analysis Results */}
      {isCleared ? (
        <section className="bg-white rounded-xl border border-slate-200 p-8 text-center">
          <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-slate-900">No active resume analysis</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Upload a PDF, DOCX, or TXT file above or click "Run Sample Analysis" to view a demonstration resume evaluation.
          </p>
        </section>
      ) : (
        !isAnalyzingResume && (
          <div className="space-y-6">
            {/* Score Summary + Section-wise Feedback */}
            <section
              aria-label="Score Overview and Section Feedback"
              className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-5 border-b border-slate-200">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Overall Resume Score
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Evaluated for {selectedTargetRole}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-3xl font-bold text-slate-900">{overallScore}</span>
                    <span className="text-xs text-slate-500"> / 100</span>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-blue-50/60 border border-blue-200 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-blue-800 uppercase tracking-wider">
                      ATS Compatibility Score
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Formatting & keyword readiness check
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-3xl font-bold text-blue-700">
                      {resumeData.atsCompatibilityScore}
                    </span>
                    <span className="text-xs text-blue-600"> / 100</span>
                  </div>
                </div>
              </div>

              {/* Section-wise Feedback */}
              <div>
                <h2 className="text-base font-semibold text-slate-900 mb-3">
                  Section-Wise Breakdown
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {resumeData.scoreBreakdown.map((item) => (
                    <div
                      key={item.name}
                      className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-900">{item.name}</span>
                        <span className="font-semibold text-blue-700">
                          {item.score} / 100 · {item.status}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Extracted Skills & Missing Keywords */}
            <section
              aria-label="Extracted Skills and Missing Keywords"
              className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-semibold text-slate-900">Extracted Skills</h2>
                  <span className="text-xs font-medium text-slate-500">
                    {resumeData.detectedKeywords.length} detected
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {resumeData.detectedKeywords.map((term) => (
                    <span
                      key={term}
                      className="inline-flex items-center gap-1.5 text-xs bg-slate-50 text-slate-800 px-2.5 py-1 rounded-md border border-slate-200"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                      <span>{term}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-semibold text-slate-900">
                    Recommended Keywords to Add
                  </h2>
                  <span className="text-xs font-medium text-slate-500">
                    {resumeData.missingKeywords.length} suggestions
                  </span>
                </div>
                <div className="space-y-2.5">
                  {resumeData.missingKeywords.map((kw) => (
                    <div
                      key={kw.term}
                      className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{kw.term}</span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                          {kw.priority} Priority
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1">{kw.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Strengths & Areas for Improvement */}
            <section
              aria-label="Strengths and Areas for Improvement"
              className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <div>
                <h2 className="text-base font-semibold text-slate-900 mb-3">Strengths</h2>
                <ul className="space-y-2.5">
                  {resumeData.strengths.map((str, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-900 mb-3">
                  Areas for Improvement
                </h2>
                <ul className="space-y-2.5">
                  {resumeData.criticalFixes.map((fix, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{fix}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Recommendations: Bullet Point Phrasing */}
            <section
              aria-label="Bullet Point Recommendations"
              className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4"
            >
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Bullet Point Recommendations
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Compare original experience lines with measurable alternatives.
                </p>
              </div>

              <div className="space-y-4">
                {resumeData.bulletImprovements.map((b) => {
                  const isCopied = copiedBulletId === b.id;
                  return (
                    <div
                      key={b.id}
                      className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-slate-800">{b.section}</span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                          {b.impactGain}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        <div className="bg-white rounded-lg p-3 border border-slate-200">
                          <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">
                            Original
                          </span>
                          <p className="text-xs text-slate-600 leading-relaxed">"{b.original}"</p>
                        </div>

                        <div className="bg-blue-50/40 rounded-lg p-3 border border-blue-200">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[11px] font-semibold uppercase text-blue-700">
                              Suggested Rewrite
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyBullet(b.id, b.optimized)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span className="text-emerald-700">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <p className="text-xs text-slate-900 font-medium leading-relaxed">
                            "{b.optimized}"
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500">
                        <strong className="text-slate-700">Why this helps:</strong> {b.rationale}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )
      )}

      {/* 4. Next Steps / Navigation Actions */}
      <section
        aria-label="Next Actions"
        className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Next Steps</h2>
          <p className="text-xs text-slate-500">
            Use your resume insights to explore matching roles or strengthen target skills.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/jobs"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Explore Matching Jobs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            to="/career-roadmap"
            className="px-4 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5 text-slate-500" />
            <span>View Career Roadmap</span>
          </Link>
        </div>
      </section>
    </div>
  );
};
