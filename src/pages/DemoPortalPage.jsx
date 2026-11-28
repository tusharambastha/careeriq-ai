import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  LayoutDashboard,
  FileText,
  Briefcase,
  Compass,
  MessageSquare,
  Users,
  ShieldCheck,
  Scale,
  TrendingUp,
  LogIn,
  ExternalLink,
  ArrowRight,
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { Badge } from '../components/Badge';

export const DemoPortalPage = () => {
  const { currentRole, switchRole } = useApp();
  const navigate = useNavigate();

  const candidatePages = [
    {
      title: "Candidate Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
      badge: "Candidate",
      badgeVariant: "indigo",
      desc: "Overview KPIs, weekly recruiter impressions area chart, active application status, and urgent interview reminders.",
      roleToActivate: "candidate"
    },
    {
      title: "AI Resume Analyzer",
      path: "/resume-analyzer",
      icon: FileText,
      badge: "AI DeepSeek-V3",
      badgeVariant: "success",
      desc: "Simulated ATS resume parser, 88 ATS compatibility score, radar chart against Staff benchmarks, and 1-click bullet optimizer.",
      roleToActivate: "candidate"
    },
    {
      title: "Job Matching & Details",
      path: "/jobs",
      icon: Briefcase,
      badge: "Semantic Matching",
      badgeVariant: "indigo",
      desc: "Multi-facet filters (Remote, Min match %, tech tags), two-pane list/detail view, match breakdown, and 1-click apply modal.",
      roleToActivate: "candidate"
    },
    {
      title: "Application Pipeline Tracker",
      path: "/applications",
      icon: Compass,
      badge: "Kanban & List",
      badgeVariant: "purple",
      desc: "Interactive Kanban board & table views, drag/move stage updater, application notes modal, and '+ Track Application' form.",
      roleToActivate: "candidate"
    },
    {
      title: "AI Interview Prep & STAR Simulator",
      path: "/interview-prep",
      icon: MessageSquare,
      badge: "Voice & Rubric",
      badgeVariant: "warning",
      desc: "Question bank by category/difficulty, audio recording stopwatch simulator, sample autofill, and immediate AI rubric evaluation.",
      roleToActivate: "candidate"
    },
    {
      title: "Career & Salary Roadmap",
      path: "/career-roadmap",
      icon: TrendingUp,
      badge: "Staff Trajectory",
      badgeVariant: "indigo",
      desc: "Sequential 4-phase architectural milestones, interactive course recommendations, and Recharts compensation growth projection.",
      roleToActivate: "candidate"
    }
  ];

  const recruiterPages = [
    {
      title: "Recruiter Command Hub",
      path: "/recruiter-dashboard",
      icon: LayoutDashboard,
      badge: "Recruiter Hub",
      badgeVariant: "indigo",
      desc: "Talent acquisition funnel bar chart, time-to-hire metrics, open engineering requisitions table, and weekly interview calendar.",
      roleToActivate: "recruiter"
    },
    {
      title: "Talent Search & Comparison",
      path: "/candidate-search",
      icon: Users,
      badge: "Head-to-Head Compare",
      badgeVariant: "success",
      desc: "Directory of technical candidates with filters, candidate selector, comparative radar chart, and side-by-side rubric matrix.",
      roleToActivate: "recruiter"
    }
  ];

  const adminPages = [
    {
      title: "Admin System Health & Telemetry",
      path: "/admin-dashboard",
      icon: ShieldCheck,
      badge: "Admin & Ops",
      badgeVariant: "navy",
      desc: "Global platform metrics, daily AI token consumption chart, live toggleable enterprise feature flags, and security audit log table.",
      roleToActivate: "admin"
    }
  ];

  const authPages = [
    {
      title: "Public Landing Page",
      path: "/",
      icon: Sparkles,
      badge: "Marketing",
      badgeVariant: "default",
      desc: "Hero with interactive preview card, enterprise metrics, Candidate vs Recruiter interactive tabs, and SaaS pricing tiers."
    },
    {
      title: "Login & Registration",
      path: "/login",
      icon: LogIn,
      badge: "Demo Auth",
      badgeVariant: "default",
      desc: "Sign-in and Sign-up forms with 1-Click quick demo autofill buttons for Candidate, Recruiter, and Admin personas."
    }
  ];

  const handleNavigate = (path, role) => {
    if (role && role !== currentRole) {
      switchRole(role);
    }
    navigate(path);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto py-2">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Cpu className="w-64 h-64 text-indigo-400" />
        </div>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold mb-4 border border-indigo-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Master Platform Directory & Sitemap</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            All 11 CareerIQ AI Pages in One Unified Link
          </h1>

          <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
            Every page, feature module, and role persona is accessible from this directory. Click any card below to launch that page with its corresponding persona automatically activated.
          </p>

          <div className="mt-5 flex items-center gap-3 flex-wrap text-xs">
            <span className="text-slate-400">Current Active Role:</span>
            <span className="font-bold uppercase tracking-wider bg-indigo-600 px-2.5 py-1 rounded text-white text-[11px]">
              {currentRole}
            </span>
          </div>
        </div>
      </div>

      {/* 1. Candidate Suite */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Candidate Experience Suite (6 Pages)</h2>
            <p className="text-xs text-slate-500">Tools designed for senior engineers and job seekers</p>
          </div>
          <span className="text-xs font-semibold text-indigo-600">Persona: Alex Chen</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {candidatePages.map((page) => {
            const Icon = page.icon;
            return (
              <div
                key={page.path}
                onClick={() => handleNavigate(page.path, page.roleToActivate)}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant={page.badgeVariant} size="sm">{page.badge}</Badge>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {page.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    {page.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
                  <span className="text-slate-400 font-mono text-[11px]">{page.path}</span>
                  <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Open Page <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Recruiter & Talent Suite */}
      <div className="space-y-3 pt-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recruiter & Talent Acquisition Suite (2 Pages)</h2>
            <p className="text-xs text-slate-500">Tools designed for technical recruiting partners and hiring squads</p>
          </div>
          <span className="text-xs font-semibold text-indigo-600">Persona: Sarah Jenkins</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recruiterPages.map((page) => {
            const Icon = page.icon;
            return (
              <div
                key={page.path}
                onClick={() => handleNavigate(page.path, page.roleToActivate)}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant={page.badgeVariant} size="sm">{page.badge}</Badge>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {page.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    {page.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
                  <span className="text-slate-400 font-mono text-[11px]">{page.path}</span>
                  <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Open Page <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Admin & Public / Auth Pages */}
      <div className="space-y-3 pt-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Admin Operations & Public Onboarding (3 Pages)</h2>
            <p className="text-xs text-slate-500">System governance, marketing, and demonstration auth</p>
          </div>
          <span className="text-xs font-semibold text-indigo-600">Persona: Devlin Marcus / Guest</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {adminPages.concat(authPages).map((page) => {
            const Icon = page.icon;
            return (
              <div
                key={page.path}
                onClick={() => handleNavigate(page.path, page.roleToActivate)}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant={page.badgeVariant} size="sm">{page.badge}</Badge>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {page.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    {page.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
                  <span className="text-slate-400 font-mono text-[11px]">{page.path}</span>
                  <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Open Page <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
