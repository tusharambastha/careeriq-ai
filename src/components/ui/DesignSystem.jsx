import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

/**
 * Linear / Vercel-inspired Button hierarchy for Light and Dark SaaS surfaces.
 */
export const Button = ({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'subtle' | 'ghost' | 'danger'
  size = 'md', // 'sm' | 'md' | 'lg'
  className = '',
  type = 'button',
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-indigo-500/50';

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2 text-xs sm:text-sm rounded-xl',
    lg: 'px-6 py-3 text-sm rounded-xl',
  };

  const variants = {
    primary:
      'bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_4px_14px_rgba(79,70,229,0.28)] border border-indigo-400/30',
    secondary:
      'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-slate-300 dark:bg-[#11182C] dark:hover:bg-[#17213B] dark:text-slate-200 dark:border-slate-700/80 dark:hover:border-slate-600 shadow-subtle',
    subtle:
      'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/15 dark:hover:bg-indigo-500/25 dark:text-indigo-300 dark:border-indigo-500/30',
    ghost:
      'bg-transparent hover:bg-slate-100 text-slate-600 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:text-slate-400 dark:hover:text-slate-100',
    danger:
      'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30',
  };

  return (
    <button
      type={type}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export const Card = ({ children, className = '', padding = 'p-5 sm:p-6', ...props }) => (
  <div
    className={`bg-white dark:bg-[#0F1629]/95 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-card ${padding} ${className}`}
    {...props}
  >
    {children}
  </div>
);

export const PageHeader = ({
  breadcrumbs = [],
  badge,
  badgeTone = 'violet', // 'violet' | 'emerald' | 'amber' | 'slate'
  title,
  subtitle,
  actions,
  meta,
  tinted = false,
}) => {
  const toneClasses = {
    violet:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
    emerald:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    amber:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    slate:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  return (
    <section
      className={`rounded-2xl border p-6 sm:p-8 shadow-card ${
        tinted
          ? 'bg-gradient-to-br from-indigo-50/80 via-white to-slate-50 border-indigo-100 dark:from-[#131C36] dark:via-[#0F1629] dark:to-[#0B101E] dark:border-indigo-500/20'
          : 'bg-white dark:bg-[#0F1629]/95 border-slate-200/90 dark:border-slate-800/90'
      }`}
    >
      {breadcrumbs.length > 0 && (
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-3 flex-wrap"
        >
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.label}>
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600 shrink-0" />}
              {crumb.to ? (
                <Link
                  to={crumb.to}
                  className="hover:text-indigo-600 dark:hover:text-indigo-300 font-medium transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-slate-900 dark:text-slate-200 font-semibold">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="min-w-0 space-y-1.5">
          {badge && (
            <div className="flex items-center gap-2.5 flex-wrap pb-0.5">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                  toneClasses[badgeTone] || toneClasses.violet
                }`}
              >
                {badge}
              </span>
            </div>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
          {meta}
        </div>

        {actions && <div className="flex items-center gap-2.5 flex-wrap shrink-0">{actions}</div>}
      </div>
    </section>
  );
};

export const SectionHeading = ({ eyebrow, title, subtitle, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
    <div>
      {eyebrow && (
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
          {eyebrow}
        </span>
      )}
      <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h2>
      {subtitle && <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const ProgressBar = ({ value = 0, tone = 'violet', height = 'h-2', className = '' }) => {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const fills = {
    violet: 'bg-gradient-to-r from-indigo-500 via-violet-500 to-blue-500',
    emerald: 'bg-gradient-to-r from-emerald-500 to-teal-400',
    amber: 'bg-gradient-to-r from-amber-500 to-orange-400',
  };

  return (
    <div className={`w-full ${height} bg-slate-200/80 dark:bg-slate-800/90 rounded-full overflow-hidden ${className}`}>
      <div
        className={`h-full ${fills[tone] || fills.violet} rounded-full transition-all duration-300`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};

export const ScoreRing = ({ score = 0, size = 104, strokeWidth = 8, label = 'Score' }) => {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 80 ? '#10B981' : clamped >= 60 ? '#6366F1' : '#F59E0B';

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-800"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
          {clamped}
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
          {label}
        </span>
      </div>
    </div>
  );
};

export const StatusNotice = ({ tone = 'info', title, children, action, role }) => {
  const styles = {
    info: {
      wrap: 'bg-indigo-50 border-indigo-200 text-slate-700 dark:bg-indigo-500/10 dark:border-indigo-500/25 dark:text-slate-300',
      icon: Info,
      iconColor: 'text-indigo-600 dark:text-indigo-400',
    },
    warning: {
      wrap: 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-500/10 dark:border-amber-500/25 dark:text-amber-100',
      icon: AlertTriangle,
      iconColor: 'text-amber-600 dark:text-amber-400',
    },
    error: {
      wrap: 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-200',
      icon: AlertCircle,
      iconColor: 'text-rose-600 dark:text-rose-400',
    },
    success: {
      wrap: 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-100',
      icon: CheckCircle2,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    },
  };

  const current = styles[tone] || styles.info;
  const Icon = current.icon;

  return (
    <div
      role={role || (tone === 'error' ? 'alert' : undefined)}
      className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${current.wrap}`}
    >
      <div className="flex items-start gap-2.5 text-xs leading-relaxed">
        <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${current.iconColor}`} />
        <div>
          {title && <p className="font-semibold text-slate-900 dark:text-white">{title}</p>}
          <div className={title ? 'mt-0.5 text-slate-700 dark:text-slate-300' : ''}>{children}</div>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

export const PageSkeleton = ({ cards = 3 }) => (
  <div className="space-y-6">
    <div className="bg-white dark:bg-[#0F1629] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-3">
      <div className="h-4 w-28 bg-slate-200 dark:bg-slate-800 rounded-full animate-pulse" />
      <div className="h-7 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
      <div className="h-4 w-96 max-w-full bg-slate-100 dark:bg-slate-800/80 rounded animate-pulse" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {Array.from({ length: cards }).map((_, idx) => (
        <div key={idx} className="bg-white dark:bg-[#0F1629] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
          <div className="h-8 w-20 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
          <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full animate-pulse" />
        </div>
      ))}
    </div>
  </div>
);
