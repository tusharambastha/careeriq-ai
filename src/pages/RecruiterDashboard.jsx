import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Users,
  Briefcase,
  TrendingUp,
  Clock,
  Sparkles,
  ArrowRight,
  Filter,
  CheckCircle2,
  Calendar,
  AlertCircle,
  FileSpreadsheet,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { Badge } from '../components/Badge';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

export const RecruiterDashboard = () => {
  const { user, recruiterStats, candidates, toggleCandidateForComparison, selectedCandidateIds, addToast } = useApp();
  const navigate = useNavigate();

  const handleCompareClick = (candId) => {
    toggleCandidateForComparison(candId);
    navigate('/candidate-search');
  };

  return (
    <div className="space-y-6">
      {/* Recruiter Header */}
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
                Recruiter Command Hub
              </h1>
              <Badge variant="indigo" size="sm">Talent Partner</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {user.title} &bull; {user.company || 'Apex Scale Partners'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            to="/candidate-search"
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Search & Compare Talent</span>
          </Link>
          <button
            onClick={() => addToast('Exporting candidate pipeline summary to CSV (Sample Action)', 'info')}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Pipeline</span>
          </button>
        </div>
      </div>

      {/* Recruiter KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Open Requisitions"
          value={recruiterStats.activeJobs}
          trend="+2 opened this month"
          trendType="up"
          subtitle="4 engineering squads"
          icon={Briefcase}
        />
        <StatCard
          title="Total Pipeline Candidates"
          value={recruiterStats.totalApplicants}
          trend="+18% MoM"
          trendType="up"
          subtitle="Avg fit score: 88%"
          icon={Users}
        />
        <StatCard
          title="Scheduled Interview Loops"
          value={recruiterStats.interviewsScheduledThisWeek}
          trend="Next: Datadog Loop"
          trendType="neutral"
          subtitle="This week's schedule"
          icon={Calendar}
        />
        <StatCard
          title="Avg Time to Hire"
          value={`${recruiterStats.avgTimeToHireDays} Days`}
          trend="-6 days vs industry benchmark"
          trendType="up"
          subtitle="Target: 21 days"
          icon={Clock}
        />
      </div>

      {/* Recharts Funnel Visualization & Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Funnel (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Talent Acquisition Funnel</h3>
              <p className="text-xs text-slate-500">Candidate flow from sourcing to accepted offer</p>
            </div>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
              {recruiterStats.offerAcceptanceRate}% Offer Acceptance
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={recruiterStats.funnelData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 35, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  dataKey="stage"
                  type="category"
                  stroke="#475569"
                  fontSize={11}
                  tickLine={false}
                  width={110}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '11px'
                  }}
                  formatter={(value) => [`${value} candidates`, 'Volume']}
                />
                <Bar dataKey="candidates" radius={[0, 6, 6, 0]}>
                  {recruiterStats.funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* This Week's Interview Schedule */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900">Priority Loops This Week</h4>
            <Badge variant="indigo" size="sm">4 Today</Badge>
          </div>

          <div className="space-y-3">
            {[
              { candidate: "Alex Chen", role: "Senior Full-Stack (Linear)", time: "Today, 2:00 PM", stage: "System Architecture" },
              { candidate: "Elena Rostova", role: "Staff Distributed Systems", time: "Tomorrow, 10:30 AM", stage: "Executive Culture Loop" },
              { candidate: "Marcus Vance", role: "Lead Frontend Architect", time: "Friday, 1:00 PM", stage: "Final Offer Negotiation" },
            ].map((interview, idx) => (
              <div key={idx} className="p-3 rounded-lg border border-slate-100 bg-slate-50/70 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900">{interview.candidate}</span>
                  <span className="text-[11px] text-indigo-600 font-semibold">{interview.time}</span>
                </div>
                <p className="text-slate-600 text-[11px]">{interview.role}</p>
                <div className="mt-2 flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-200/60">
                  <span className="text-slate-500">{interview.stage}</span>
                  <span className="font-medium text-emerald-600">Calendar Synced</span>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => addToast('Google Calendar / Outlook ATS connector is active (Sample)', 'info')}
            className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
          >
            Manage Recruiter Calendar
          </button>
        </div>
      </div>

      {/* Open Requisitions Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Active Engineering Requisitions</h3>
            <p className="text-xs text-slate-500">Live positions open across talent squads</p>
          </div>
          <Link
            to="/jobs"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <span>Manage Job Postings</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6">Requisition Title</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Applicants</th>
                <th className="py-3 px-4">AI Matched (90%+)</th>
                <th className="py-3 px-4">Time Open</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {recruiterStats.recentRequisitions.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-6 font-bold text-slate-900">{req.title}</td>
                  <td className="py-3.5 px-4 text-slate-600">{req.department}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800">{req.applicants} candidates</td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                      {req.matched} strong matches
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">{req.daysOpen} days</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={req.status === 'Urgent' ? 'warning' : 'success'} size="sm">
                      {req.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <Link
                      to="/candidate-search"
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      Source Talent &rarr;
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
