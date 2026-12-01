import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  FileText,
  Briefcase,
  Target,
  Compass,
  MessageSquare,
  Kanban,
  ArrowRight,
  Users,
  UserCheck,
  ChevronRight
} from 'lucide-react';

export const LandingPage = () => {
  const { switchRole } = useApp();
  const navigate = useNavigate();

  const handleLaunchCandidate = () => {
    switchRole('candidate');
    navigate('/dashboard');
  };

  const handleLaunchRecruiter = () => {
    switchRole('recruiter');
    navigate('/recruiter-dashboard');
  };

  const scrollToFeatures = () => {
    const el = document.getElementById('core-features');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const features = [
    {
      title: 'AI Resume Analysis',
      description:
        'Upload a sample resume to review simulated ATS formatting checks, keyword coverage, and bullet improvement suggestions.',
      path: '/resume-analyzer',
      icon: FileText
    },
    {
      title: 'Intelligent Job Matching',
      description:
        'Filter roles by work mode, skill tags, and match score, with a breakdown of skills and experience alignment.',
      path: '/jobs',
      icon: Briefcase
    },
    {
      title: 'Skill Gap Analysis',
      description:
        'Compare your current profile against target engineering competencies to spot priority areas to strengthen.',
      path: '/career-roadmap',
      icon: Target
    },
    {
      title: 'Career Roadmap',
      description:
        'Follow sequential learning milestones, course suggestions, and progression stages toward your next role.',
      path: '/career-roadmap',
      icon: Compass
    },
    {
      title: 'Interview Preparation',
      description:
        'Practice technical and behavioral (STAR) questions with a built-in timer and simulated rubric feedback.',
      path: '/interview-prep',
      icon: MessageSquare
    },
    {
      title: 'Application Tracking',
      description:
        'Organize saved, applied, interviewing, and offered positions across Kanban board and table views.',
      path: '/applications',
      icon: Kanban
    }
  ];

  const steps = [
    {
      number: '01',
      title: 'Upload & Analyze Your Resume',
      description:
        'Inspect simulated ATS compatibility checks, missing keywords, and clearer ways to phrase your project experience.'
    },
    {
      number: '02',
      title: 'Discover Matching Opportunities',
      description:
        'Browse sample roles ranked by skill overlap, save favorites, submit mock applications, and track each stage.'
    },
    {
      number: '03',
      title: 'Improve Skills & Prepare for Interviews',
      description:
        'Follow structured roadmap milestones and rehearse technical and STAR interview prompts at your own pace.'
    }
  ];

  return (
    <div className="bg-white text-slate-900">
      {/* 1. Hero Section */}
      <section className="bg-white border-b border-slate-200 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Hero Copy & CTAs */}
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                CareerIQ — Recruitment & Career Intelligence Prototype
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                Organize your job search, build skills, and prepare for interviews.
              </h1>

              <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
                CareerIQ brings resume review, job matching, career roadmaps, interview practice, and recruiter candidate evaluation into one clean, interactive workspace powered by sample demonstration data.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleLaunchCandidate}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={scrollToFeatures}
                  className="px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-sm font-semibold transition-colors"
                >
                  Explore Features
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs text-slate-600">
                <Link to="/login" className="text-blue-700 hover:underline font-medium">
                  Sign In
                </Link>
                <span className="text-slate-300">·</span>
                <Link to="/register" className="text-blue-700 hover:underline font-medium">
                  Create Account
                </Link>
                <span className="text-slate-300">·</span>
                <Link to="/portal" className="text-slate-700 hover:text-blue-700 font-medium">
                  Browse All Demo Pages
                </Link>
              </div>
            </div>

            {/* Simple Workspace Preview Box */}
            <div className="lg:col-span-5">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <span className="text-xs font-semibold text-slate-900">
                    Included Demo Modules
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    Sample Data
                  </span>
                </div>

                <Link
                  to="/resume-analyzer"
                  className="block bg-white border border-slate-200 rounded-lg p-3.5 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">
                      Resume Analyzer (Simulated)
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Review ATS score breakdown, missing keywords, and bullet edits.
                  </p>
                </Link>

                <Link
                  to="/jobs"
                  className="block bg-white border border-slate-200 rounded-lg p-3.5 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">
                      Job Matching & Tracker
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Filter openings by skills and move applications across stages.
                  </p>
                </Link>

                <Link
                  to="/interview-prep"
                  className="block bg-white border border-slate-200 rounded-lg p-3.5 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">
                      Interview Practice & Roadmap
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Rehearse STAR prompts and view milestone readiness.
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Core Features */}
      <section id="core-features" className="bg-slate-50 border-b border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Core Platform Features
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Every tool below is available to explore interactively in the frontend prototype using sample data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.title}
                  to={feature.path}
                  className="bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">{feature.title}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                    <span>Open tool</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. How It Works */}
      <section className="bg-white border-b border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              How It Works
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              A simple three-step workflow to organize your career preparation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step) => (
              <div
                key={step.number}
                className="bg-slate-50 border border-slate-200 rounded-xl p-5"
              >
                <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                  Step {step.number}
                </span>
                <h3 className="text-base font-semibold text-slate-900 mt-3">
                  {step.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Platform Overview (Candidates & Recruiters) */}
      <section className="bg-slate-50 border-b border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Built for Candidates and Recruiters
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              CareerIQ supports both job seekers preparing for roles and recruiters reviewing candidate pipelines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Candidate Overview */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    For Candidates & Students
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Review simulated resume feedback, filter matching roles, track application stages on a Kanban board, follow career roadmap milestones, and practice structured interview answers.
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleLaunchCandidate}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                >
                  <span>Open Candidate Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Recruiter Overview */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    For Recruiters & Hiring Teams
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  View requisition funnels, search technical candidate profiles, and compare up to three candidates side by side across skill dimensions and target compensation.
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleLaunchRecruiter}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                >
                  <span>Open Recruiter Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <Link
                  to="/candidate-search"
                  className="text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Compare Candidates
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Final CTA */}
      <section className="bg-white py-14 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Ready to explore CareerIQ?
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Start in the candidate workspace, sign in with a demo role, or view all pages from the directory. All data shown is sample data for demonstration.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleLaunchCandidate}
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
            >
              Get Started
            </button>

            <Link
              to="/login"
              className="px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-sm font-semibold transition-colors"
            >
              Sign In / Register
            </Link>

            <Link
              to="/portal"
              className="px-5 py-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-sm font-semibold transition-colors"
            >
              All Demo Pages
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
