import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2 } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export const AdminDashboard = () => {
  const { user, adminMetrics, addToast } = useApp();
  const [flags, setFlags] = useState(adminMetrics.featureFlags);
  const [chartMetric, setChartMetric] = useState('tokens'); // 'tokens' | 'queries'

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
    <div className="space-y-6">
      {/* 1. Page Header */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Admin Dashboard
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Monitor platform metrics, feature configurations, and audit activity (sample data).
            </p>
            {user.title && (
              <p className="text-xs text-slate-500 mt-0.5 truncate">{user.title}</p>
            )}
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium self-start md:self-auto shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-600" />
          <span>
            Status: {user.systemStatus || 'Healthy'}
            {user.activeNodes ? ` · ${user.activeNodes} Nodes` : ''}
          </span>
        </div>
      </section>

      {/* 2. Platform Overview */}
      <section
        aria-label="Platform Overview"
        className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">Monthly Active Users</span>
            <span className="text-2xl font-bold text-slate-900 mt-0.5 block">
              {adminMetrics.activeUsersMonthly}
            </span>
            <span className="text-[11px] text-emerald-700 font-medium mt-0.5 block">
              {adminMetrics.activeUsersGrowth}
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">Resumes Analyzed</span>
            <span className="text-2xl font-bold text-slate-900 mt-0.5 block">
              {adminMetrics.totalResumesAnalyzed}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              Sample cumulative total
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">Interview Simulations</span>
            <span className="text-2xl font-bold text-blue-700 mt-0.5 block">
              {adminMetrics.interviewSimulationsCompleted}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              Completed sessions
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">System Uptime</span>
            <span className="text-2xl font-bold text-slate-900 mt-0.5 block">
              {adminMetrics.systemUptime}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              Avg latency: {adminMetrics.avgAiLatencyMs}ms
            </span>
          </div>
        </div>
      </section>

      {/* 3 & 4. Analytics + Platform Management */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 4. Analytics */}
        <section
          aria-label="Usage Analytics"
          className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Daily AI Usage Overview
              </h2>
              <p className="text-xs text-slate-500">
                {quotaPercent}% of monthly allocated quota used
              </p>
            </div>

            <div className="bg-slate-100 p-1 rounded-lg border border-slate-200 inline-flex text-xs self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setChartMetric('tokens')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  chartMetric === 'tokens'
                    ? 'bg-white text-blue-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tokens
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('queries')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  chartMetric === 'queries'
                    ? 'bg-white text-blue-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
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
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) =>
                    val >= 1000 ? `${Math.round(val / 1000)}k` : val
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    color: '#0f172a',
                    fontSize: '12px'
                  }}
                  formatter={(value) => [
                    Number(value).toLocaleString(),
                    chartMetric === 'tokens' ? 'Tokens' : 'Evaluations'
                  ]}
                />
                <Bar
                  dataKey={chartMetric}
                  fill="#2563eb"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 3. Platform Management (Feature Flags) */}
        <section
          aria-label="Feature Configuration"
          className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Feature Configuration
              </h2>
              <p className="text-xs text-slate-500">
                {enabledFlagsCount} of {flags.length} features enabled
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {flags.map((flag) => (
              <div
                key={flag.key}
                className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 leading-snug">
                    {flag.name}
                  </p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap text-[11px]">
                    <span
                      className={`font-medium px-1.5 py-0.5 rounded border ${
                        flag.environment === 'Production'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {flag.environment}
                    </span>
                    <span className="text-slate-500">Rollout: {flag.rollout}%</span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400 mt-1 truncate">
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
                    flag.enabled ? 'bg-blue-600' : 'bg-slate-200'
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

      {/* 5. Recent Activity / Audit Trail */}
      <section
        aria-label="Audit Trail"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Recent System Activity
            </h2>
            <p className="text-xs text-slate-500">
              Audit log of platform configuration and account actions
            </p>
          </div>
          <span className="text-xs text-slate-500 shrink-0">
            {adminMetrics.auditLogs.length} entries
          </span>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-5">Timestamp</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Client IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {adminMetrics.auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-5 text-slate-500 whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900">{log.actor}</td>
                  <td className="py-3 px-4 text-blue-700 font-medium">{log.action}</td>
                  <td className="py-3 px-4 text-slate-600">{log.target}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-right font-mono text-slate-500 text-[11px] whitespace-nowrap">
                    {log.ip}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked List (no horizontal overflow) */}
        <div className="md:hidden divide-y divide-slate-200">
          {adminMetrics.auditLogs.map((log) => (
            <div key={log.id} className="p-4 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-blue-700">{log.action}</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {log.status}
                </span>
              </div>
              <p className="text-slate-900 font-medium">{log.actor}</p>
              <p className="text-slate-600">{log.target}</p>
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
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
