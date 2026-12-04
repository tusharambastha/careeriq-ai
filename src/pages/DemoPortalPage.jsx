import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/ui/DesignSystem';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Compass,
  MessageSquare,
  Users,
  ShieldCheck,
  TrendingUp,
  LogIn,
  Home,
  ArrowRight,
  ArrowLeft,
  LayoutGrid,
} from 'lucide-react';

export const DemoPortalPage = () => {
  const { currentRole, switchRole } = useApp();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = [
    {
      id: 'candidate',
      title: 'Candidate Experience',
      subtitle: 'Career preparation modules backed by PostgreSQL & Gemini AI (plus Application Tracker sample)',
      items: [
        {
          title: 'Candidate Dashboard',
          path: '/dashboard',
          icon: LayoutDashboard,
          status: 'Live Workspace',
          desc: 'Personal overview loading live resume, job match, and roadmap data when signed in, with demo fallback when signed out.',
          roleToActivate: 'candidate',
        },
        {
          title: 'Resume Analyzer',
          path: '/resume-analyzer',
          icon: FileText,
          status: 'Live AI + DB',
          desc: 'Upload PDF resumes for Apache PDFBox extraction, Gemini AI ATS scoring, section feedback, and saved analysis history.',
          roleToActivate: 'candidate',
        },
        {
          title: 'Job Matching & Details',
          path: '/jobs',
          icon: Briefcase,
          status: 'Live AI + DB',
          desc: 'Browse PostgreSQL job listings, run Gemini AI match analysis (with skill-overlap fallback), save roles, and apply.',
          roleToActivate: 'candidate',
        },
        {
          title: 'My Applications Tracker',
          path: '/applications',
          icon: Compass,
          status: 'Sample Demo',
          desc: 'Preview sample job applications across List and Kanban Board views, update stages, and add temporary UI entries.',
          roleToActivate: 'candidate',
        },
        {
          title: 'Interview Preparation',
          path: '/interview-prep',
          icon: MessageSquare,
          status: 'Live AI + DB',
          desc: 'Practice across 6 interview categories with timer tracking, Gemini AI evaluation (with static fallback), and saved history.',
          roleToActivate: 'candidate',
        },
        {
          title: 'Career Roadmap',
          path: '/career-roadmap',
          icon: TrendingUp,
          status: 'Live DB',
          desc: 'Create personalized roadmaps, manage goals, milestones, and tasks with real-time progress persisted in PostgreSQL.',
          roleToActivate: 'candidate',
        },
      ],
    },
    {
      id: 'recruiter',
      title: 'Recruiter Tools',
      subtitle: 'Sample preview dashboards for hiring teams (Role: Recruiter)',
      items: [
        {
          title: 'Recruiter Dashboard',
          path: '/recruiter-dashboard',
          icon: LayoutDashboard,
          status: 'Sample Demo',
          desc: 'Sample hiring overview, mock open requisitions table, pipeline stage breakdown, and candidate shortlist.',
          roleToActivate: 'recruiter',
        },
        {
          title: 'Candidate Search & Comparison',
          path: '/candidate-search',
          icon: Users,
          status: 'Sample Demo',
          desc: 'Sample candidate search by skills, experience, or location with side-by-side comparison of mock profiles.',
          roleToActivate: 'recruiter',
        },
      ],
    },
    {
      id: 'admin',
      title: 'Administration & Onboarding',
      subtitle: 'Sample platform operations, public landing page, and JWT authentication',
      items: [
        {
          title: 'Admin Dashboard',
          path: '/admin-dashboard',
          icon: ShieldCheck,
          status: 'Sample Demo',
          desc: 'Sample platform overview metrics, mock daily usage chart, local feature configuration toggles, and sample audit log.',
          roleToActivate: 'admin',
        },
        {
          title: 'Landing Page',
          path: '/',
          icon: Home,
          status: 'Public',
          desc: 'Platform introduction covering core features, three-step workflow, and candidate/recruiter workspace entry.',
        },
        {
          title: 'Sign In & Registration',
          path: '/login',
          icon: LogIn,
          status: 'Live Auth',
          desc: 'Sign up or log in using Spring Security JWT authentication backed by PostgreSQL, with optional demo workspace access.',
        },
      ],
    },
  ];

  const handleNavigate = (path, role) => {
    if (role && role !== currentRole) {
      switchRole(role);
    }
    navigate(path);
  };

  const visibleCategories =
    activeCategory === 'all'
      ? categories
      : categories.filter((c) => c.id === activeCategory);

  const totalModules = categories.reduce((sum, cat) => sum + cat.items.length, 0);

  return (
    <div className="space-y-7">
      <PageHeader
        tinted
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'All Modules Directory' },
        ]}
        badge={
          <>
            <LayoutGrid className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>{totalModules} Modules</span>
          </>
        }
        badgeTone="violet"
        title="Modules Directory"
        subtitle="Explore every CareerIQ page from one place. Live modules persist to PostgreSQL and Gemini AI; Sample Demo views showcase prototype mock data."
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 px-3.5 py-2 rounded-xl shadow-sm">
              Active Role: <strong className="text-slate-900 dark:text-white capitalize">{currentRole}</strong>
            </span>

            <Link
              to="/"
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
              <span>Back to Home</span>
            </Link>
          </div>
        }
      />

      {/* Category Filter Tabs */}
      <section aria-label="Module Categories" className="ciq-card p-2.5 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            activeCategory === 'all'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
          }`}
        >
          All Modules ({totalModules})
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeCategory === cat.id
                ? 'bg-indigo-600 text-white'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
            }`}
          >
            {cat.title} ({cat.items.length})
          </button>
        ))}
      </section>

      {/* Categorized Module Cards */}
      <div className="space-y-9">
        {visibleCategories.map((category) => (
          <section key={category.id} className="space-y-3.5">
            <div className="border-b border-slate-200 dark:border-slate-800/90 pb-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">{category.title}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">{category.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {category.items.map((page) => {
                const Icon = page.icon;
                return (
                  <button
                    key={page.path}
                    type="button"
                    onClick={() => handleNavigate(page.path, page.roleToActivate)}
                    className="text-left ciq-card-interactive p-5 sm:p-6 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3.5">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/80 dark:border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                            page.status.startsWith('Live')
                              ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                              : page.status === 'Sample Demo'
                                ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                                : 'bg-slate-50 dark:bg-[#090D18] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          {page.status}
                        </span>
                      </div>

                      <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors">
                        {page.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">{page.desc}</p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between text-xs w-full">
                      <span className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">{page.path}</span>
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1">
                        <span>Open Module</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
