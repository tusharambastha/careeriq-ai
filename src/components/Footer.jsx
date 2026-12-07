import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Database, Cpu } from 'lucide-react';
import careerIqLogo from '../assets/careeriq-logo.jpg';

export const Footer = () => {
  return (
    <footer className="bg-slate-100/80 dark:bg-[#060911] border-t border-slate-200 dark:border-white/[0.08] mt-auto transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-9">
          <div className="md:col-span-1 space-y-3.5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="bg-white rounded-lg p-0.5 ring-1 ring-slate-200 dark:ring-white/20 shrink-0">
                <img
                  src={careerIqLogo}
                  alt="CareerIQ"
                  className="h-9 w-auto object-contain rounded-md"
                />
              </div>
              <span className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-white">
                Career<span className="text-indigo-600 dark:text-indigo-400">IQ</span>
              </span>
            </Link>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              AI Recruitment &amp; Career Intelligence Platform combining PDF resume evaluation, job matching, career roadmaps, and interview preparation.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 text-[11px] font-semibold border dark:border-emerald-500/25">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Stateless HS256 JWT Security
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3.5">
              Candidate Intelligence
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/resume-analyzer" className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">
                  AI Resume Checker &amp; Score
                </Link>
              </li>
              <li>
                <Link to="/jobs" className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">
                  AI Job Matching
                </Link>
              </li>
              <li>
                <Link to="/career-roadmap" className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">
                  Career Roadmap Builder
                </Link>
              </li>
              <li>
                <Link to="/interview-prep" className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">
                  Interview Preparation Studio
                </Link>
              </li>
              <li>
                <Link to="/applications" className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">
                  Application Tracker (Sample)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3.5">
              Workspace &amp; Sample Views
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">
                  Candidate Dashboard
                </Link>
              </li>
              <li>
                <Link to="/recruiter-dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">
                  Recruiter Dashboard (Sample)
                </Link>
              </li>
              <li>
                <Link to="/candidate-search" className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">
                  Candidate Search (Sample)
                </Link>
              </li>
              <li>
                <Link to="/admin-dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">
                  Admin Operations (Sample)
                </Link>
              </li>
              <li>
                <Link to="/portal" className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">
                  All Modules Directory
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3.5">
              Platform Architecture
            </h4>
            <div className="bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-[11px] text-slate-600 dark:text-slate-400 space-y-2.5 leading-relaxed">
              <div className="flex items-center gap-1.5 text-slate-900 dark:text-slate-200 font-semibold">
                <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>PostgreSQL + Spring Boot 4</span>
              </div>
              <p>
                Auth, Resume Analysis, Job Matching, Career Roadmap, and Interview Prep persist to PostgreSQL. Recruiter, Tracker, and Admin pages showcase sample data.
              </p>
              <div className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300 font-semibold">
                <Cpu className="w-3.5 h-3.5 shrink-0" />
                <span>Google Gemini AI + Fallbacks</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>&copy; {new Date().getFullYear()} CareerIQ Platform. Academic &amp; Portfolio Project.</div>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/resume-analyzer" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
              Resume Analyzer
            </Link>
            <span className="text-slate-300 dark:text-slate-700">&bull;</span>
            <Link to="/dashboard" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
              Candidate Workspace
            </Link>
            <span className="text-slate-300 dark:text-slate-700">&bull;</span>
            <Link to="/portal" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
              Module Directory
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
