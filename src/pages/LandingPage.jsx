import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ScoreRing, ProgressBar, SectionHeading } from '../components/ui/DesignSystem';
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
  ChevronRight,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  UploadCloud,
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
      title: 'AI Resume Checker',
      badge: 'Live AI + DB',
      description:
        'Upload text-based PDF resumes for Apache PDFBox extraction, Gemini AI ATS scoring, detected skills, and concrete edits.',
      path: '/resume-analyzer',
      icon: FileText,
    },
    {
      title: 'Intelligent Job Matching',
      badge: 'Live AI + DB',
      description:
        'Benchmark your skills against PostgreSQL job openings with Gemini fit rationales, matched/missing tags, and saved roles.',
      path: '/jobs',
      icon: Briefcase,
    },
    {
      title: 'Career Roadmap Builder',
      badge: 'Live DB',
      description:
        'Organize current-to-target role goals, learning phases, and task checklists with real-time completion tracking.',
      path: '/career-roadmap',
      icon: Compass,
    },
    {
      title: 'Interview Preparation Studio',
      badge: 'Live AI + DB',
      description:
        'Rehearse 18 technical and STAR questions across 6 categories with timer tracking, Gemini evaluation, and saved history.',
      path: '/interview-prep',
      icon: MessageSquare,
    },
    {
      title: 'Application Pipeline Tracker',
      badge: 'Sample Demo',
      description:
        'Preview interactive List and 5-column Kanban job stage workflows across Saved, Applied, Interview, and Offer columns.',
      path: '/applications',
      icon: Kanban,
    },
    {
      title: 'Skill Gap Diagnostics',
      badge: 'Live DB',
      description:
        'Link detected resume skills to target role expectations to spot high-priority areas for focused preparation.',
      path: '/career-roadmap',
      icon: Target,
    },
  ];

  const steps = [
    {
      number: '01',
      title: 'Upload Your PDF Resume',
      description:
        'Drop any digital PDF resume up to 5 MB. Apache PDFBox extracts structured text securely inside Spring Boot.',
    },
    {
      number: '02',
      title: 'Inspect Score & Skill Gaps',
      description:
        'Review an ATS score breakdown, strengths, missing keywords, and prioritized role matches powered by Gemini AI.',
    },
    {
      number: '03',
      title: 'Execute Roadmap & Interviews',
      description:
        'Turn identified gaps into milestone tasks and practice timed Java, Spring Boot, SQL, DSA, HR, and STAR prompts.',
    },
  ];

  const previewChecks = [
    'PDF parsability & section hierarchy verified',
    'Strong match on Java, Spring Boot & PostgreSQL',
    'Add 2 quantified latency/throughput bullets',
  ];

  return (
    <div className="text-slate-800 dark:text-slate-200">
      {/* 1. Dark Linear / Vercel Hero Section */}
      <section className="relative border-b border-slate-200 dark:border-white/[0.08] py-16 sm:py-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.04)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(148,163,184,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_20%,#000_60%,transparent_100%)]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50/80 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>CareerIQ &middot; AI Career &amp; Recruitment Intelligence</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
                The career intelligence workspace built for{' '}
                <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 dark:from-indigo-300 dark:via-violet-300 dark:to-blue-400 bg-clip-text text-transparent">
                  modern engineering talent.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                Analyze PDF resumes with Gemini AI, benchmark skill fit against PostgreSQL job openings, track skill milestones, and rehearse technical interviews inside one unified SaaS dashboard.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/resume-analyzer"
                  className="px-6 py-3 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-sm font-semibold shadow-[0_1px_0_0_rgba(255,255,255,0.2)_inset,0_6px_20px_rgba(79,70,229,0.3)] border border-indigo-400/30 transition-all inline-flex items-center gap-2"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Check Your Resume</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={handleLaunchCandidate}
                  className="px-5 py-3 rounded-xl bg-white dark:bg-[#0F1629] hover:bg-slate-50 dark:hover:bg-[#15203B] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 text-sm font-semibold transition-colors"
                >
                  Open Workspace
                </button>

                <button
                  type="button"
                  onClick={scrollToFeatures}
                  className="px-4 py-3 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.05] text-sm font-semibold transition-colors"
                >
                  Explore Features
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  PostgreSQL Persistence
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  Stateless HS256 JWT
                </span>
                <Link to="/resume-analyzer" className="text-indigo-700 dark:text-indigo-300 hover:text-indigo-800 dark:hover:text-indigo-200 hover:underline font-semibold">
                  Upload Resume (No Login) &rarr;
                </Link>
              </div>
            </div>

            {/* Right Elevated Dark Preview Panel */}
            <div className="lg:col-span-5">
              <div className="bg-white dark:bg-[#0F1629]/95 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-popover p-6 space-y-5 relative">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-4">
                    <ScoreRing score={86} size={74} strokeWidth={6} label="ATS" />
                    <div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 mb-1.5">
                        Gemini AI Ready
                      </span>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white">Resume Intelligence Report</h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400">Structured check preview</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {previewChecks.map((item, idx) => (
                    <div
                      key={item}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800/90 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          idx < 2 ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'
                        }`}
                      />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-400">Role Keyword Alignment</span>
                    <span className="font-bold text-indigo-700 dark:text-indigo-300">86%</span>
                  </div>
                  <ProgressBar value={86} tone="violet" />
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <Link
                    to="/resume-analyzer"
                    className="px-3 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 text-xs font-semibold text-center transition-colors"
                  >
                    Upload Your PDF
                  </Link>
                  <Link
                    to="/jobs"
                    className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#090D18] hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300 text-xs font-semibold text-center border border-slate-200 dark:border-slate-800 transition-colors"
                  >
                    Browse Matched Jobs
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Core Platform Features */}
      <section id="core-features" className="ciq-band-secondary bg-white dark:bg-[#090E1A] border-b border-slate-200/80 dark:border-white/[0.06] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="Platform Capabilities"
            title="Everything required for end-to-end career readiness"
            subtitle="Jump straight into any candidate tool with zero login required, or switch workspace views anytime."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature) => {
              const Icon = feature.icon;
              const isLive = feature.badge.startsWith('Live');
              return (
                <Link
                  key={feature.title}
                  to={feature.path}
                  className="ciq-card-interactive p-6 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/80 dark:border-indigo-500/25 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          isLive
                            ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                            : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                        }`}
                      >
                        {feature.badge}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                  <span className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-700 dark:group-hover:text-indigo-300">
                    <span>Open module</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Three-Step Architecture Flow */}
      <section className="ciq-band-primary bg-slate-50 dark:bg-[#070B14] border-b border-slate-200/80 dark:border-white/[0.06] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="Three-Step Flow"
            title="From raw PDF to interview readiness"
            subtitle="Structured workflow designed around signal clarity and measurable progression."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step) => (
              <div key={step.number} className="ciq-card p-6 space-y-3">
                <span className="inline-flex items-center text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 px-2.5 py-1 rounded-full">
                  Step {step.number}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{step.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Dual Workspaces */}
      <section className="ciq-band-secondary bg-white dark:bg-[#090E1A] border-b border-slate-200/80 dark:border-white/[0.06] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="Dual Experience"
            title="Built for candidates and hiring teams"
            subtitle="Candidate workflows persist live to PostgreSQL & Gemini AI; Recruiter views preview structured talent evaluation."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="ciq-card p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/80 dark:border-indigo-500/25 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">For Candidates &amp; Students</h3>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                    Live Backend
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Upload PDF resumes for real Gemini evaluation, rank open jobs by skill overlap, save and apply to roles, manage custom roadmap phases, and build a persisted interview answer history.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
                <button
                  type="button"
                  onClick={handleLaunchCandidate}
                  className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-1.5"
                >
                  <span>Open Candidate Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="ciq-card p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">For Recruiters &amp; Admins</h3>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                    Sample Preview
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Explore requisition funnels, filter sample talent profiles, compare up to three candidates side by side across rubric scores, and inspect platform audit telemetry demos.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleLaunchRecruiter}
                  className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-1.5"
                >
                  <span>Open Recruiter View</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to="/candidate-search"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Compare Candidates
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Bottom CTA */}
      <section className="ciq-band-primary bg-slate-50 dark:bg-[#070B14] py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-indigo-50/90 via-white to-slate-50 dark:from-[#141D38] dark:via-[#0F1629] dark:to-[#0B101E] border border-indigo-200/80 dark:border-indigo-500/25 p-8 sm:p-12 text-center shadow-popover space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Ready to evaluate your resume and career plan?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Upload your PDF resume to get an instant Gemini AI ATS score, keyword-linked LinkedIn &amp; Naukri searches, and matched roles — with zero candidate login required.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleLaunchCandidate}
                className="px-6 py-3 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-sm font-semibold border border-indigo-400/30 shadow-subtle transition-all"
              >
                Launch Candidate Dashboard
              </button>

              <Link
                to="/resume-analyzer"
                className="px-5 py-3 rounded-xl bg-slate-50 dark:bg-[#090D18] hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-sm font-semibold transition-colors"
              >
                Analyze Resume Free
              </Link>

              <Link
                to="/portal"
                className="px-5 py-3 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 text-sm font-semibold transition-colors"
              >
                Browse All Modules
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
