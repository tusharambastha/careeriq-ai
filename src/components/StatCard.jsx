import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

export const StatCard = ({
  title,
  value,
  subtitle,
  trend,
  trendType = 'up',
  icon: Icon,
  badgeText,
  className = '',
}) => {
  return (
    <div
      className={`bg-white dark:bg-[#0F1629]/95 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 shadow-card hover:shadow-card-hover hover:border-indigo-300 dark:hover:border-indigo-500/35 transition-all duration-200 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            {title}
          </p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {value}
            </h3>
            {badgeText && (
              <span className="text-[11px] font-semibold bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 border dark:border-indigo-500/30 px-2 py-0.5 rounded-full">
                {badgeText}
              </span>
            )}
          </div>
        </div>
        {Icon && (
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border-indigo-100 text-indigo-600 dark:bg-indigo-500/15 border dark:border-indigo-500/25 flex items-center justify-center dark:text-indigo-400 shrink-0">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs">
          {trend && (
            <span
              className={`inline-flex items-center gap-0.5 font-semibold shrink-0 ${
                trendType === 'up'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : trendType === 'down'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {trendType === 'up' && <ArrowUpRight className="w-3.5 h-3.5" />}
              {trendType === 'down' && <ArrowDownRight className="w-3.5 h-3.5" />}
              {trendType === 'neutral' && <Minus className="w-3.5 h-3.5" />}
              {trend}
            </span>
          )}
          {subtitle && <span className="text-slate-500 dark:text-slate-400 truncate">{subtitle}</span>}
        </div>
      )}
    </div>
  );
};
