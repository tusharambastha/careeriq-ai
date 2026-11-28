import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  ArrowRight,
  CheckCircle,
  FileText,
  Briefcase,
  Compass,
  MessageSquare,
  Users,
  ShieldCheck,
  TrendingUp,
  Cpu,
  Star,
  Layers,
  ChevronRight,
  BarChart3,
  Award
} from 'lucide-react';
import { Badge } from '../components/Badge';

export const LandingPage = () => {
  const { switchRole } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('candidate');

  const handleLaunchCandidate = () => {
    switchRole('candidate');
    navigate('/dashboard');
  };

  const handleLaunchRecruiter = () => {
    switchRole('recruiter');
    navigate('/recruiter-dashboard');
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-32 overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="absolute inset-0 bg-[radial-gradient(#e0e7ff_1px,transparent_1px)] [background-size:24px_24px] opacity-60 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold mb-6 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Next-Gen AI Career & Talent Intelligence</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
              Recruit smarter. Advance faster with <span className="text-indigo-600">CareerIQ</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              The unified intelligence platform for senior tech talent and elite recruitment teams. Real-time ATS resume optimization, high-accuracy job matching, and STAR interview simulation.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={handleLaunchCandidate}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 group"
              >
                <span>Explore Candidate Portal</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={handleLaunchRecruiter}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm border border-slate-300 shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <span>Recruiter Command Hub</span>
                <Users className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                No credit card required
              </span>
              <span className="text-slate-300">&bull;</span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                Instant interactive demo
              </span>
            </div>
          </div>

          {/* Interactive Hero Preview Card */}
          <div className="max-w-4xl mx-auto rounded-2xl border border-slate-200/90 bg-slate-50/70 p-2 sm:p-3 shadow-xl backdrop-blur-xs">
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="bg-slate-900 text-slate-200 px-4 py-3 flex items-center justify-between text-xs border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 font-mono text-slate-400 text-[11px]">career-iq-intelligence.app/preview</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  Live AI Engine Active
                </div>
              </div>

              <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Module 1: ATS Resume Score */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-600">Resume Optimization</span>
                    <Badge variant="indigo" size="sm">95% ATS Pass</Badge>
                  </div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-extrabold text-slate-900">89</span>
                    <span className="text-xs text-slate-500">/ 100 Overall Score</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mb-2">
                    <div className="bg-indigo-600 h-full w-[89%]" />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Strong quantified metrics in distributed caching & modern frontend architecture.
                  </p>
                </div>

                {/* Module 2: AI Job Match */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-600">Top Semantic Match</span>
                    <Badge variant="success" size="sm">96% High Fit</Badge>
                  </div>
                  <p className="text-sm font-bold text-slate-900">Linear</p>
                  <p className="text-xs text-slate-600 mb-2">Senior Full-Stack Engineer</p>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-700">React</span>
                    <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-700">TypeScript</span>
                    <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-700">Real-time</span>
                  </div>
                </div>

                {/* Module 3: Interview Prep */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-600">Upcoming Loop</span>
                    <Badge variant="purple" size="sm">Round 2</Badge>
                  </div>
                  <p className="text-sm font-bold text-slate-900">Datadog System Design</p>
                  <p className="text-xs text-slate-600 mb-2">Distributed Consensus & Telemetry</p>
                  <Link
                    to="/interview-prep"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Start AI Mock Drill <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Proof Metrics */}
      <section className="py-10 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-slate-500 mb-6">
            Benchmarked against standards from high-velocity engineering organizations
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-3xl font-extrabold text-slate-900 tracking-tight">94.8%</p>
              <p className="text-xs text-slate-600 font-medium mt-1">First-Round Interview Rate</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-slate-900 tracking-tight">14 Days</p>
              <p className="text-xs text-slate-600 font-medium mt-1">Average Recruiter Time to Hire</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-slate-900 tracking-tight">240,000+</p>
              <p className="text-xs text-slate-600 font-medium mt-1">Synthetic Resumes Evaluated</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-slate-900 tracking-tight">3.8x</p>
              <p className="text-xs text-slate-600 font-medium mt-1">Candidate Compensation Growth</p>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Value Proposition: Candidate vs Recruiter */}
      <section className="py-16 md:py-24 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Tailored Intelligence for Both Sides of the Hiring Equation
            </h2>
            <p className="text-sm text-slate-600 mt-3">
              Switch views instantly to experience the workflow designed for high-caliber engineers or high-urgency recruiters.
            </p>

            <div className="inline-flex mt-6 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                onClick={() => setActiveTab('candidate')}
                className={`px-5 py-2 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'candidate'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                For Candidates & Engineers
              </button>
              <button
                onClick={() => setActiveTab('recruiter')}
                className={`px-5 py-2 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'recruiter'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                For Talent Partners & Recruiters
              </button>
            </div>
          </div>

          {activeTab === 'candidate' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 mb-4">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Deep Semantic Resume Scorer</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Avoid the ATS black hole. Our AI decomposes your resume against real ATS parsers (Greenhouse, Lever, Workday) and optimizes bullet points with quantified metrics.
                </p>
                <Link to="/resume-analyzer" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                  Analyze Resume Now <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-4">
                  <Briefcase className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">High-Precision Job Matching</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Go beyond crude keyword search. We analyze codebase stacks, engineering culture, and salary transparency to pair you with high-affinity engineering teams.
                </p>
                <Link to="/jobs" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                  Explore Matched Openings <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all">
                <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600 mb-4">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">AI STAR Interview Simulator</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Practice complex system design questions and leadership behavioral prompts with timed simulations, receiving immediate rubric scores and clarity breakdowns.
                </p>
                <Link to="/interview-prep" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                  Try Interview Drill <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 mb-4">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Head-to-Head Candidate Compare</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Evaluate candidates side-by-side across architecture, coding benchmarks, culture signals, and salary expectations without tedious manual spreadsheet sorting.
                </p>
                <Link to="/candidate-search" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                  Open Talent Comparison <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 mb-4">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Pipeline Funnel Analytics</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Monitor candidate drop-off rates across screening, technical loops, and offer acceptance. Forecast closing probabilities with predictive requisition analytics.
                </p>
                <Link to="/recruiter-dashboard" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                  View Recruiter Funnel <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-4">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Bias-Shielded Scoring</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Fair, objective evaluations focusing purely on verified technical proficiency, architectural track record, and communication effectiveness.
                </p>
                <Link to="/admin-dashboard" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                  Review Admin Governance <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Pricing / Access Plans */}
      <section className="py-16 md:py-24 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Predictable, Transparent Pricing</h2>
            <p className="text-sm text-slate-600 mt-2">
              Sample subscription tiers. All features available to explore in this interactive prototype.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Tier 1 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Free Starter</span>
                <div className="flex items-baseline gap-1 mt-3 mb-4">
                  <span className="text-3xl font-bold text-slate-900">$0</span>
                  <span className="text-xs text-slate-500">/ month</span>
                </div>
                <p className="text-xs text-slate-600 mb-6">Essential tools for active job seekers entering the market.</p>
                <ul className="space-y-3 text-xs text-slate-600">
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> 3 AI Resume Scans / month</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> Unlimited Job Browsing</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> Basic Application Tracker</li>
                </ul>
              </div>
              <button
                onClick={handleLaunchCandidate}
                className="mt-8 w-full py-2.5 rounded-lg border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                Launch Free Demo
              </button>
            </div>

            {/* Tier 2 (Highlighted) */}
            <div className="bg-white rounded-2xl p-6 border-2 border-indigo-600 shadow-lg relative flex flex-col justify-between">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-bold tracking-wider uppercase px-3 py-0.5 rounded-full">
                Most Popular for Engineers
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Pro Careerist</span>
                <div className="flex items-baseline gap-1 mt-3 mb-4">
                  <span className="text-3xl font-bold text-slate-900">$29</span>
                  <span className="text-xs text-slate-500">/ month</span>
                </div>
                <p className="text-xs text-slate-600 mb-6">Complete career acceleration suite for senior & staff talent.</p>
                <ul className="space-y-3 text-xs text-slate-600">
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> Unlimited ATS Resume Optimizations</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> Interactive Voice & STAR Interview Drills</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> Staff Level Salary & Skill Gap Roadmap</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> Direct Recruiter Profile Highlighting</li>
                </ul>
              </div>
              <button
                onClick={handleLaunchCandidate}
                className="mt-8 w-full py-2.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 shadow-xs transition-colors"
              >
                Launch Pro Experience
              </button>
            </div>

            {/* Tier 3 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Talent Enterprise</span>
                <div className="flex items-baseline gap-1 mt-3 mb-4">
                  <span className="text-3xl font-bold text-slate-900">$249</span>
                  <span className="text-xs text-slate-500">/ seat / month</span>
                </div>
                <p className="text-xs text-slate-600 mb-6">Designed for high-growth tech recruitment squads and scale-ups.</p>
                <ul className="space-y-3 text-xs text-slate-600">
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> Unlimited Candidate Head-to-Head Compare</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> Full Requisition Funnel Telemetry</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> Greenhouse & Lever Webhook Connectors</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> Dedicated Account Manager & SLAs</li>
                </ul>
              </div>
              <button
                onClick={handleLaunchRecruiter}
                className="mt-8 w-full py-2.5 rounded-lg border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                Launch Recruiter Hub
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-16 bg-slate-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-indigo-300 text-xs font-semibold mb-4 border border-slate-700">
            <Cpu className="w-3.5 h-3.5" />
            <span>Fully Functional Demonstration Sandbox</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to experience the CareerIQ AI Platform?
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-xl mx-auto">
            Test the live resume analysis engine, navigate the Kanban application board, compare candidate benchmarks, or practice mock interview questions.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={handleLaunchCandidate}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition-all"
            >
              Start Candidate Demo
            </button>
            <button
              onClick={handleLaunchRecruiter}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-all"
            >
              Start Recruiter Demo
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
