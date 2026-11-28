import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  FileText,
  Briefcase,
  Compass,
  MessageSquare,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Clock,
  Calendar,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Award,
  Zap,
  Bookmark
} from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { Badge } from '../components/Badge';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export const CandidateDashboard = () => {
  const { user, jobs, applications, savedJobIds, resumeData } = useApp();

  const activeApplications = applications.filter(
    (a) => a.stage === 'applied' || a.stage === 'interviewing' || a.stage === 'offered'
  );

  const topJobs = [...jobs].sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);

  // Profile impression analytics over past 7 days (sample demonstration data)
  const viewsData = [
    { day: 'Mon', recruiterViews: 14, searchAppearances: 42 },
    { day: 'Tue', recruiterViews: 22, searchAppearances: 58 },
    { day: 'Wed', recruiterViews: 35, searchAppearances: 74 },
    { day: 'Thu', recruiterViews: 28, searchAppearances: 65 },
    { day: 'Fri', recruiterViews: 44, searchAppearances: 88 },
    { day: 'Sat', recruiterViews: 18, searchAppearances: 40 },
    { day: 'Sun', recruiterViews: 26, searchAppearances: 52 },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-100 shadow-sm"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Welcome back, {user.name}
              </h1>
              <Badge variant="indigo" size="sm">Senior / Staff Track</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-xl">
              {user.title} at {user.currentCompany} &bull; {user.location}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            to="/resume-analyzer"
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Optimize Resume</span>
          </Link>
          <Link
            to="/jobs"
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors flex items-center gap-1.5"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>View 90%+ Matches</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="ATS Resume Score"
          value={`${resumeData.atsCompatibilityScore} / 100`}
          trend="+4 pts this week"
          trendType="up"
          subtitle="Top 8% of candidates"
          icon={FileText}
        />
        <StatCard
          title="Active Applications"
          value={activeApplications.length}
          trend="2 in Onsite Loops"
          trendType="up"
          subtitle="5 total tracked"
          icon={Briefcase}
        />
        <StatCard
          title="High Fit Matches"
          value={jobs.filter((j) => j.matchScore >= 90).length}
          trend="3 new today"
          trendType="up"
          subtitle="Based on your stack"
          icon={Sparkles}
        />
        <StatCard
          title="AI Mock Drills Done"
          value="6 Sessions"
          trend="92% clarity score"
          trendType="up"
          subtitle="System Design focus"
          icon={MessageSquare}
        />
      </div>

      {/* Urgent Action Alert: Upcoming Interview Drill */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 rounded-2xl p-5 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0">
            <Calendar className="w-5 h-5 text-indigo-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-indigo-400/20 text-indigo-200 border border-indigo-300/30">
                Action Recommended
              </span>
              <span className="text-xs text-indigo-200">Datadog Onsite Loop in 48 hours</span>
            </div>
            <h4 className="text-sm sm:text-base font-semibold mt-1">
              Prepare for Round 3: Distributed Consensus & Telemetry Streaming
            </h4>
            <p className="text-xs text-slate-300 mt-0.5">
              Practice Raft protocol trade-offs, Kafka partitioning, and P99 latency budgets with CareerIQ's STAR simulator.
            </p>
          </div>
        </div>
        <Link
          to="/interview-prep"
          className="self-start md:self-auto px-4 py-2 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-slate-100 transition-colors shrink-0 flex items-center gap-1.5"
        >
          <span>Launch AI Mock Drill</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Two Column Layout: Top Matches & Application Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Top Matched Jobs (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Highest Affinity Job Matches</h2>
              <p className="text-xs text-slate-500">Ranked by semantic stack overlap & seniority fit</p>
            </div>
            <Link
              to="/jobs"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <span>View all {jobs.length} jobs</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {topJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-card hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={job.companyLogo}
                    alt={job.company}
                    className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-900">{job.title}</h4>
                      <Badge variant="success" size="sm">
                        {job.matchScore}% Match
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
                      <span className="font-medium text-slate-700">{job.company}</span>
                      <span>&bull;</span>
                      <span>{job.location}</span>
                      <span>&bull;</span>
                      <span className="text-slate-900 font-semibold">{job.salaryRange}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      {job.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                  <span className="text-[11px] text-slate-400">{job.postedDate}</span>
                  <Link
                    to={`/jobs?selected=${job.id}`}
                    className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition-colors flex items-center gap-1"
                  >
                    <span>View Role</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Profile Search Impression Telemetry Chart */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Recruiter Impressions & Views</h4>
                <p className="text-xs text-slate-500">Weekly candidate discovery trend</p>
              </div>
              <Badge variant="indigo" size="sm">
                +38% vs last week
              </Badge>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={viewsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRecruiter" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '8px',
                      border: 'none',
                      color: '#fff',
                      fontSize: '11px'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="recruiterViews"
                    name="Recruiter Views"
                    stroke="#4f46e5"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRecruiter)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column: Active Application Stages & Skill Gaps (1 col) */}
        <div className="space-y-5">
          {/* Active Applications Card */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Application Pipeline</h4>
                <p className="text-xs text-slate-500">Recent status movements</p>
              </div>
              <Link
                to="/applications"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Track Kanban
              </Link>
            </div>

            <div className="space-y-3">
              {applications.slice(0, 4).map((app) => (
                <div
                  key={app.id}
                  className="p-3 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900">{app.company}</span>
                    <Badge
                      variant={
                        app.stage === 'offered'
                          ? 'success'
                          : app.stage === 'interviewing'
                          ? 'indigo'
                          : app.stage === 'rejected'
                          ? 'danger'
                          : 'default'
                      }
                      size="sm"
                    >
                      {app.stageLabel}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-1">{app.role}</p>
                  <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>{app.nextAction}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Staff Skill Gap Insight */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-slate-900">Staff Target Skill Gaps</h4>
              <Badge variant="warning" size="sm">Next Step</Badge>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-3">
              Your profile is in the 89th percentile for Full-Stack, but adding these 2 distributed keywords unlocks Staff bands:
            </p>
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">Raft Distributed Consensus</span>
                <span className="text-indigo-600 font-bold">40% / 85%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full w-[47%]" />
              </div>

              <div className="flex items-center justify-between text-xs mt-2">
                <span className="font-medium text-slate-700">pgvector / Vector Search</span>
                <span className="text-indigo-600 font-bold">55% / 90%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full w-[61%]" />
              </div>
            </div>

            <Link
              to="/career-roadmap"
              className="w-full py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold text-center block transition-colors"
            >
              View Full Career Roadmap
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
