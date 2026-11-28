import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Cpu,
  RefreshCw,
  Sliders,
  ChevronDown,
  Info
} from 'lucide-react';
import { Badge } from '../components/Badge';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';

export const ResumeAnalyzer = () => {
  const { resumeData, isAnalyzingResume, analyzeStep, simulateResumeUpload, addToast } = useApp();
  const [copiedBulletId, setCopiedBulletId] = useState(null);
  const [selectedTargetRole, setSelectedTargetRole] = useState('Senior / Staff Full-Stack Engineer');
  const [dragOver, setDragOver] = useState(false);

  const handleCopyBullet = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedBulletId(id);
    addToast('Optimized bullet copied to clipboard!', 'success');
    setTimeout(() => setCopiedBulletId(null), 2500);
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer ? e.dataTransfer.files : e.target.files;
    if (files && files.length > 0) {
      simulateResumeUpload(files[0]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              AI Resume Analyzer & ATS Benchmark
            </h1>
            <Badge variant="indigo" size="sm">DeepSeek-V3 Engine</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Simulated machine-parsing evaluation against real-world Applicant Tracking Systems (Greenhouse, Lever, Workday) and Staff Engineer competencies.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <label className="text-xs text-slate-500 font-medium">Target Role:</label>
          <select
            value={selectedTargetRole}
            onChange={(e) => setSelectedTargetRole(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:border-indigo-600"
          >
            <option>Senior / Staff Full-Stack Engineer</option>
            <option>Lead Frontend Architect</option>
            <option>Staff Distributed Systems Engineer</option>
            <option>AI Application Engineer</option>
          </select>
        </div>
      </div>

      {/* Upload & Re-scan Simulation Box */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleFileDrop}
        className={`bg-white rounded-2xl border-2 border-dashed transition-all p-6 text-center ${
          dragOver ? 'border-indigo-500 bg-indigo-50/30' : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        {isAnalyzingResume ? (
          <div className="py-6 flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-full border-3 border-indigo-200 border-t-indigo-600 animate-spin" />
            <h4 className="text-sm font-bold text-slate-900">Analyzing Document Vectors</h4>
            <p className="text-xs text-indigo-600 font-medium animate-pulse">{analyzeStep}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Drag and drop your updated PDF / DOCX resume
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Current active document: <span className="font-semibold text-slate-800">{resumeData.fileName}</span> ({resumeData.analyzedAt})
              </p>
            </div>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Upload New Version</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  onChange={handleFileDrop}
                />
              </label>
              <button
                type="button"
                onClick={() => simulateResumeUpload(null)}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-run Simulated Parse</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Score Overview & Radar Benchmark */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Overall ATS Score & Score Breakdown (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-18 h-18 rounded-2xl bg-indigo-50 border border-indigo-100 flex flex-col items-center justify-center p-3 text-center">
                  <span className="text-3xl font-extrabold text-indigo-600 leading-none">
                    {resumeData.atsCompatibilityScore}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-slate-400 mt-1">/ 100</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">High Match Potential</h3>
                    <Badge variant="success" size="sm">Passed ATS Filters</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Your profile ranks in the top 12% of applicants for {selectedTargetRole}.
                  </p>
                </div>
              </div>

              <div className="text-left sm:text-right text-xs">
                <span className="text-slate-400 block">Parsing Engine</span>
                <span className="font-semibold text-slate-800">DeepSeek-V3 ATS Core</span>
              </div>
            </div>

            {/* Sub-scores */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6">
              {resumeData.scoreBreakdown.map((item) => (
                <div key={item.name} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-800">{item.name}</span>
                    <span className="font-bold text-indigo-600">{item.score} / 100</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full ${
                        item.score >= 90
                          ? 'bg-emerald-500'
                          : item.score >= 80
                          ? 'bg-indigo-600'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Keywords Found vs Missing Keywords */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold text-slate-900">High-Priority Missing Keywords</h4>
                <span className="text-xs text-rose-600 font-medium">Add to experience bullets</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {resumeData.missingKeywords.map((kw) => (
                  <div key={kw.term} className="p-3 rounded-lg border border-rose-100 bg-rose-50/40 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-900">{kw.term}</span>
                      <Badge variant="danger" size="sm">{kw.priority} Urgency</Badge>
                    </div>
                    <p className="text-[11px] text-slate-600">{kw.reason}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold text-slate-900">Detected Keywords & Technical Taxonomy</h4>
                <span className="text-xs text-emerald-600 font-medium">
                  {resumeData.detectedKeywords.length} verified terms found
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {resumeData.detectedKeywords.map((term) => (
                  <span
                    key={term}
                    className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md border border-slate-200"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    {term}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Competency Radar Chart & Key Strengths (1 col) */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-bold text-slate-900">Competency vs Benchmark</h4>
              <Badge variant="indigo" size="sm">Staff Baseline</Badge>
            </div>
            <p className="text-xs text-slate-500 mb-3">Comparing your resume against top 10% accepted candidates</p>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={resumeData.radarData} margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 10 }} />
                  <PolarRadiusAxis stroke="#cbd5e1" angle={30} domain={[0, 100]} />
                  <Radar
                    name="Your Score"
                    dataKey="score"
                    stroke="#4f46e5"
                    fill="#4f46e5"
                    fillOpacity={0.4}
                  />
                  <Radar
                    name="Staff Benchmark"
                    dataKey="benchmark"
                    stroke="#94a3b8"
                    fill="#94a3b8"
                    fillOpacity={0.15}
                  />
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
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card">
            <h4 className="text-sm font-bold text-slate-900 mb-3">AI Formatting Diagnostic</h4>
            <div className="space-y-2.5">
              {resumeData.strengths.map((str, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{str}</span>
                </div>
              ))}
              {resumeData.criticalFixes.map((fix, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{fix}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Before & After Bullet Point Optimizer */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <h3 className="text-base font-bold text-slate-900">
                1-Click Metric-Driven Bullet Optimization
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Transforms passive phrasing into quantifiable business outcomes aligned with Staff engineering expectations.
            </p>
          </div>
          <Badge variant="success" size="sm">
            XYZ Formula (Accomplished [X], measured by [Y], by doing [Z])
          </Badge>
        </div>

        <div className="space-y-4 mt-2">
          {resumeData.bulletImprovements.map((b) => {
            const isCopied = copiedBulletId === b.id;
            return (
              <div
                key={b.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition-all hover:border-slate-300"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-600">{b.section}</span>
                  <Badge variant="indigo" size="sm">{b.impactGain}</Badge>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Before */}
                  <div className="bg-white rounded-lg p-3 border border-slate-200">
                    <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Original Draft
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed italic">
                      "{b.original}"
                    </p>
                  </div>

                  {/* After */}
                  <div className="bg-indigo-50/50 rounded-lg p-3 border border-indigo-200/80 relative">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase text-indigo-700 mb-1">
                      <span>AI Rewritten (Staff Caliber)</span>
                      <button
                        onClick={() => handleCopyBullet(b.id, b.optimized)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Bullet</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-slate-900 font-medium leading-relaxed">
                      "{b.optimized}"
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200/60 text-[11px] text-slate-500 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span><strong>AI Rationale:</strong> {b.rationale}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
