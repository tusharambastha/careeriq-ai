import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  Cpu,
  Activity,
  Layers,
  Database,
  Users,
  Server,
  Zap,
  CheckCircle2,
  Clock,
  Sliders,
  AlertTriangle,
  RotateCcw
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
  Legend
} from 'recharts';

export const AdminDashboard = () => {
  const { user, adminMetrics, addToast } = useApp();
  const [flags, setFlags] = useState(adminMetrics.featureFlags);

  const toggleFlag = (key) => {
    setFlags((prev) =>
      prev.map((f) => {
        if (f.key === key) {
          const newState = !f.enabled;
          addToast(`Feature flag '${f.name}' toggled to ${newState ? 'ENABLED' : 'DISABLED'}`, 'info');
          return { ...f, enabled: newState };
        }
        return f;
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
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
                System Health & AI Infrastructure
              </h1>
              <Badge variant="navy" size="sm">Admin Console</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {user.title} &bull; Operational Region: us-east-1 & eu-central-1
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>All 16 Model Inference Nodes Healthy</span>
          </div>
        </div>
      </div>

      {/* Admin KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Monthly Active Users"
          value={adminMetrics.activeUsersMonthly}
          trend={adminMetrics.activeUsersGrowth}
          trendType="up"
          subtitle="Enterprise & Candidates"
          icon={Users}
        />
        <StatCard
          title="Total Resumes Analyzed"
          value={adminMetrics.totalResumesAnalyzed}
          trend="+12,400 this week"
          trendType="up"
          subtitle="ATS parsers active"
          icon={Database}
        />
        <StatCard
          title="System SLA Uptime"
          value={adminMetrics.systemUptime}
          trend="Zero incidents reported"
          trendType="up"
          subtitle="Last 90 days rolling"
          icon={Activity}
        />
        <StatCard
          title="Avg Model Latency"
          value={`${adminMetrics.avgAiLatencyMs}ms`}
          trend="-32ms optimization"
          trendType="up"
          subtitle="DeepSeek-V3 Inference"
          icon={Cpu}
        />
      </div>

      {/* Recharts Token Usage Chart */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Daily AI Model Token Consumption & Queries</h3>
            <p className="text-xs text-slate-500">Monitoring token quota burns across all enterprise accounts</p>
          </div>
          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
            68% of Monthly Allocated Quota
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={adminMetrics.tokenUsageData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '8px',
                  border: 'none',
                  color: '#fff',
                  fontSize: '11px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="tokens" name="Tokens (1k)" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              <Bar dataKey="queries" name="Evaluations" fill="#94a3b8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Feature Flags Manager */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Enterprise AI Feature Flags</h3>
            <p className="text-xs text-slate-500">Live operational toggles and Canary rollout thresholds</p>
          </div>
          <Badge variant="indigo" size="sm">Dynamic Config</Badge>
        </div>

        <div className="divide-y divide-slate-100">
          {flags.map((flag) => (
            <div key={flag.key} className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">{flag.name}</span>
                  <Badge variant={flag.environment === 'Production' ? 'success' : 'warning'} size="sm">
                    {flag.environment}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Key: <code className="font-mono text-slate-600">{flag.key}</code> &bull; Rollout: {flag.rollout}%
                </p>
              </div>

              <button
                onClick={() => toggleFlag(flag.key)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  flag.enabled ? 'bg-indigo-600' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    flag.enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Security & System Audit Logs */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Security & Operational Audit Trail</h3>
            <p className="text-xs text-slate-500">Immutable ledger of platform transactions</p>
          </div>
          <span className="text-xs text-slate-400 font-mono">SOC2 Compliant Log Sink</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6">Timestamp</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target Resource</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Client IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {adminMetrics.auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-6 text-slate-500 font-medium">{log.timestamp}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{log.actor}</td>
                  <td className="py-3 px-4 text-indigo-700 font-medium">{log.action}</td>
                  <td className="py-3 px-4 text-slate-600">{log.target}</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-right font-mono text-slate-400 text-[11px]">{log.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
