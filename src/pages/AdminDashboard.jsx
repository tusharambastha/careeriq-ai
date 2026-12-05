import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { PageHeader, StatusNotice } from '../components/ui/DesignSystem';
import { CheckCircle2 } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const AdminDashboard = () => {
  const { user, adminMetrics, addToast } = useApp();
  const { isDark } = useTheme();
  const [flags, setFlags] = useState(adminMetrics.featureFlags);
  const [chartMetric, setChartMetric] = useState('tokens');

  const toggleFlag = (key) => {
    setFlags((prev) =>
      prev.map((f) => {
        if (f.key === key) {
          const newState = !f.enabled;
          addToast(
            `Feature flag '${f.name}' toggled to ${newState ? 'ENABLED' : 'DISABLED'}`,
            'info'
          );
          return { ...f, enabled: newState };
        }
        return f;
      })
    );
  };

  const enabledFlagsCount = flags.filter((f) => f.enabled).length;
  const quotaPercent = user.monthlyQuotaUsedPercent ?? 68;

  return (
    <div className="space-y-7">
      <StatusNotice tone="warning" title="Sample Admin Operations Module (No Database Persistence)">
        Metrics, daily chart telemetry, feature flag switches, and audit log rows on this screen use frontend mock datasets and local browser state only — toggles are not saved to PostgreSQL.
      </StatusNotice>

      {/* 1. Header */}
      <PageHeader
        tinted
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Admin Dashboard' },
        ]}
        badge="Sample Demo · Platform Operations"
        badgeTone="amber"
        title="Admin Dashboard"
        subtitle="Monitor sample platform usage metrics, feature flag toggles, and simulated audit activity."
        meta={
          <div className="flex items-center gap-3 mt-3 pt-3 border-t border-indigo-200/80 dark:border-indigo-500/20">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-800 shrink-0"
            />
            <div className="text-xs">
              <p className="font-bold text-slate-900 dark:text-white">{user.name}</p>
              {user.title && <p className="text-slate-600 dark:text-slate-400">{user.title}</p>}
            </div>
          </div>
        }
        actions={
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>
              Status: {user.systemStatus || 'Healthy'}
              {user.activeNodes ? ` · ${user.activeNodes} Nodes` : ''}
            </span>
          </div>
        }
      />

      {/* 2. Platform Overview */}
      <section aria-label="Platform Overview" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ciq-card p-5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Monthly Active Users</span>
          <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
            {adminMetrics.activeUsersMonthly}
          </span>
          <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold mt-1 block">
            {adminMetrics.activeUsersGrowth}
          </span>
        </div>

        <div className="ciq-card p-5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Resumes Analyzed</span>
          <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
            {adminMetrics.totalResumesAnalyzed}
          </span>
          <span className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 block">Sample cumulative total</span>
        </div>

        <div className="ciq-card p-5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">Interview Sessions</span>
          <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1 block">
            {adminMetrics.interviewSimulationsCompleted}
          </span>
          <span className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 block">Sample completed count</span>
        </div>

        <div className="ciq-card p-5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">System Uptime</span>
          <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
            {adminMetrics.systemUptime}
          </span>
          <span className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 block">
            Avg latency: {adminMetrics.avgAiLatencyMs}ms
          </span>
        </div>
      </section>

      {/* 3 & 4. Analytics + Feature Flags */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section aria-label="Usage Analytics" className="lg:col-span-7 ciq-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Daily AI Usage Overview</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {quotaPercent}% of sample monthly quota benchmark
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-[#090D18] p-1 rounded-xl border border-slate-200 dark:border-slate-800 inline-flex text-xs self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setChartMetric('tokens')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  chartMetric === 'tokens'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Tokens
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('queries')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  chartMetric === 'queries'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Evaluations
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={adminMetrics.tokenUsageData}
                margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1E293B' : '#E2E8F0'} vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke={isDark ? '#94A3B8' : '#64748B'}
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: isDark ? '#1E293B' : '#E2E8F0' }}
                />
                <YAxis
                  stroke={isDark ? '#94A3B8' : '#64748B'}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => (val >= 1000 ? `${Math.round(val / 1000)}k` : val)}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(99, 102, 241, 0.08)' : 'rgba(99, 102, 241, 0.06)' }}
                  contentStyle={{
                    backgroundColor: isDark ? '#0F1629' : '#FFFFFF',
                    borderRadius: '12px',
                    border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                    color: isDark ? '#F8FAFC' : '#0F172A',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [
                    Number(value).toLocaleString(),
                    chartMetric === 'tokens' ? 'Tokens' : 'Evaluations',
                  ]}
                />
                <Bar
                  dataKey={chartMetric}
                  fill={isDark ? '#6366F1' : '#4F46E5'}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section aria-label="Feature Configuration" className="lg:col-span-5 ciq-card p-6 space-y-4">
          <div className="pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Feature Configuration</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {enabledFlagsCount} of {flags.length} sample flags enabled
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {flags.map((flag) => (
              <div
                key={flag.key}
                className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug">{flag.name}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap text-[11px]">
                    <span
                      className={`font-semibold px-2 py-0.5 rounded-full border ${
                        flag.environment === 'Production'
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                          : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                      }`}
                    >
                      {flag.environment}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">Rollout: {flag.rollout}%</span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400 mt-1 truncate">
                    {flag.key}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={flag.enabled}
                  aria-label={`Toggle ${flag.name}`}
                  onClick={() => toggleFlag(flag.key)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    flag.enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      flag.enabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Audit Trail */}
      <section aria-label="Audit Trail" className="ciq-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/90 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent System Activity</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Sample audit log of platform configuration and account actions
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 shrink-0">
            {adminMetrics.auditLogs.length} entries
          </span>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#090D18] border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-5">Timestamp</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Client IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {adminMetrics.auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-indigo-50/70 dark:hover:bg-indigo-500/10 transition-colors">
                  <td className="py-3.5 px-5 text-slate-600 dark:text-slate-400 whitespace-nowrap">{log.timestamp}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">{log.actor}</td>
                  <td className="py-3.5 px-4 text-indigo-600 dark:text-indigo-400 font-semibold">{log.action}</td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">{log.target}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right font-mono text-slate-600 dark:text-slate-400 text-[11px] whitespace-nowrap">
                    {log.ip}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
          {adminMetrics.auditLogs.map((log) => (
            <div key={log.id} className="p-4 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-indigo-600 dark:text-indigo-400">{log.action}</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {log.status}
                </span>
              </div>
              <p className="text-slate-900 dark:text-white font-semibold">{log.actor}</p>
              <p className="text-slate-600 dark:text-slate-400">{log.target}</p>
              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 pt-1">
                <span>{log.timestamp}</span>
                <span className="font-mono">{log.ip}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
