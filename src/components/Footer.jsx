import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Shield, Cpu, ExternalLink } from 'lucide-react';
import { SAMPLE_ENVIRONMENT_NOTICE } from '../data/mockData';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-bold text-base tracking-tight text-slate-900">CareerIQ AI</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              AI Recruitment & Career Intelligence Platform bridging talent matching, ATS resume optimization, and high-stakes interview readiness.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-100 text-slate-600 text-[11px] font-medium border border-slate-200">
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              SOC2 Type II & GDPR Compliant
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">Candidate Intelligence</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li><Link to="/resume-analyzer" className="hover:text-indigo-600 transition-colors">AI Resume Analyzer & ATS Score</Link></li>
              <li><Link to="/jobs" className="hover:text-indigo-600 transition-colors">Semantic Job Matching</Link></li>
              <li><Link to="/applications" className="hover:text-indigo-600 transition-colors">Application Pipeline Tracker</Link></li>
              <li><Link to="/interview-prep" className="hover:text-indigo-600 transition-colors">STAR AI Interview Preparation</Link></li>
              <li><Link to="/career-roadmap" className="hover:text-indigo-600 transition-colors">Staff Engineering Roadmap</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">Enterprise & Recruiters</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li><Link to="/recruiter-dashboard" className="hover:text-indigo-600 transition-colors">Recruiter Command Center</Link></li>
              <li><Link to="/candidate-search" className="hover:text-indigo-600 transition-colors">Candidate Search & Comparison</Link></li>
              <li><Link to="/admin-dashboard" className="hover:text-indigo-600 transition-colors">Platform Telemetry & AI Quota</Link></li>
              <li><span className="text-slate-400">Greenhouse / Lever API Sync (Mock)</span></li>
              <li><span className="text-slate-400">Custom Evaluation Rubrics</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">Prototype Disclosure</h4>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[11px] text-slate-500 space-y-2">
              <p>
                <strong>Sample Platform:</strong> All company names, candidate records, scores, and chart metrics are synthesized demonstration data.
              </p>
              <div className="flex items-center gap-1 text-indigo-600 font-medium">
                <Cpu className="w-3.5 h-3.5" />
                <span>Simulated AI Engine</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} CareerIQ AI Technologies Inc. All rights reserved.
          </div>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/login" className="hover:text-slate-800">Demo Sign In</Link>
            <span className="text-slate-300">&bull;</span>
            <Link to="/dashboard" className="hover:text-slate-800">Candidate View</Link>
            <span className="text-slate-300">&bull;</span>
            <Link to="/recruiter-dashboard" className="hover:text-slate-800">Recruiter View</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
