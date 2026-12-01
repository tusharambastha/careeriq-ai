import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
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
  ArrowLeft
} from 'lucide-react';

export const DemoPortalPage = () => {
  const { currentRole, switchRole } = useApp();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = [
    {
      id: 'candidate',
      title: 'Candidate Experience',
      subtitle: 'Career preparation tools for candidates and students (Role: Candidate)',
      items: [
        {
          title: 'Candidate Dashboard',
          path: '/dashboard',
          icon: LayoutDashboard,
          status: 'Candidate Demo',
          desc: 'Personal overview showing resume and roadmap progress, recommended jobs, application counts, and quick actions.',
          roleToActivate: 'candidate'
        },
        {
          title: 'Resume Analyzer',
          path: '/resume-analyzer',
          icon: FileText,
          status: 'Simulated Demo',
          desc: 'Drag-and-drop resume upload with simulated ATS scoring, section feedback, extracted skills, and bullet suggestions.',
          roleToActivate: 'candidate'
        },
        {
          title: 'Job Matching & Details',
          path: '/jobs',
          icon: Briefcase,
          status: 'Candidate Demo',
          desc: 'Search and filter openings by location, job type, experience, and match score with split-view details and apply modal.',
          roleToActivate: 'candidate'
        },
        {
          title: 'My Applications Tracker',
          path: '/applications',
          icon: Compass,
          status: 'Candidate Demo',
          desc: 'Track job applications across List and Kanban Board views, update stages, and add custom applications.',
          roleToActivate: 'candidate'
        },
        {
          title: 'Interview Preparation',
          path: '/interview-prep',
          icon: MessageSquare,
          status: 'Simulated Demo',
          desc: 'Practice technical and STAR questions one at a time with a practice timer, sample key points, and simulated feedback.',
          roleToActivate: 'candidate'
        },
        {
          title: 'Career Roadmap',
          path: '/career-roadmap',
          icon: TrendingUp,
          status: 'Candidate Demo',
          desc: 'Track milestone completion across sequential phases, current learning focus, resources, and skill gap progress.',
          roleToActivate: 'candidate'
        }
      ]
    },
    {
      id: 'recruiter',
      title: 'Recruiter Tools',
      subtitle: 'Requisition overview and candidate comparison tools (Role: Recruiter)',
      items: [
        {
          title: 'Recruiter Dashboard',
          path: '/recruiter-dashboard',
          icon: LayoutDashboard,
          status: 'Recruiter Demo',
          desc: 'Hiring overview, open requisitions table, hiring pipeline stage breakdown, and pipeline candidate shortlist.',
          roleToActivate: 'recruiter'
        },
        {
          title: 'Candidate Search & Comparison',
          path: '/candidate-search',
          icon: Users,
          status: 'Recruiter Demo',
          desc: 'Search candidates by skills, experience, or location and compare up to three profiles side by side.',
          roleToActivate: 'recruiter'
        }
      ]
    },
    {
      id: 'admin',
      title: 'Administration & Onboarding',
      subtitle: 'Platform operations, landing overview, and demo sign-in',
      items: [
        {
          title: 'Admin Dashboard',
          path: '/admin-dashboard',
          icon: ShieldCheck,
          status: 'Admin Demo',
          desc: 'Platform overview metrics, daily usage bar chart, feature configuration toggles, and system audit log.',
          roleToActivate: 'admin'
        },
        {
          title: 'Landing Page',
          path: '/',
          icon: Home,
          status: 'Public',
          desc: 'Platform introduction covering core features, three-step workflow, and candidate/recruiter workspace entry.'
        },
        {
          title: 'Sign In & Registration',
          path: '/login',
          icon: LogIn,
          status: 'Demo Auth',
          desc: 'Two-column login and account creation forms with quick autofill for Candidate, Recruiter, and Admin roles.'
        }
      ]
    }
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
    <div className="space-y-6">
      {/* 1. Header */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Demo Portal
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              {totalModules} Modules
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Explore all CareerIQ demonstration modules from one place. Opening a module automatically activates its corresponding role view.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap shrink-0">
          <span className="text-xs bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg">
            Active Role: <strong className="text-slate-900 capitalize">{currentRole}</strong>
          </span>

          <Link
            to="/"
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
            <span>Back to Home</span>
          </Link>
        </div>
      </section>

      {/* Category Filter Tabs */}
      <section
        aria-label="Module Categories"
        className="bg-white rounded-xl border border-slate-200 p-2 flex flex-wrap gap-1.5"
      >
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            activeCategory === 'all'
              ? 'bg-blue-600 text-white font-semibold'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          All Modules ({totalModules})
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeCategory === cat.id
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {cat.title} ({cat.items.length})
          </button>
        ))}
      </section>

      {/* 2 & 3. Categorized Demo Modules */}
      <div className="space-y-8">
        {visibleCategories.map((category) => (
          <section key={category.id} className="space-y-3">
            <div className="border-b border-slate-200 pb-2">
              <h2 className="text-base font-semibold text-slate-900">{category.title}</h2>
              <p className="text-xs text-slate-500">{category.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {category.items.map((page) => {
                const Icon = page.icon;
                return (
                  <button
                    key={page.path}
                    type="button"
                    onClick={() => handleNavigate(page.path, page.roleToActivate)}
                    className="text-left bg-white rounded-xl border border-slate-200 p-5 hover:border-blue-400 focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-50 text-slate-700 border border-slate-200">
                          {page.status}
                        </span>
                      </div>

                      <h3 className="font-semibold text-sm text-slate-900 group-hover:text-blue-700 transition-colors">
                        {page.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {page.desc}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs w-full">
                      <span className="text-slate-400 font-mono text-[11px]">
                        {page.path}
                      </span>
                      <span className="font-semibold text-blue-600 inline-flex items-center gap-1">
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
