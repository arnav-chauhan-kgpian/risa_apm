import React from 'react';
import { LucideIcon } from 'lucide-react';

export type BadgeVariant = 'positive' | 'warning' | 'neutral' | 'accent';

export interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  badge?: {
    text: string;
    variant: BadgeVariant;
  };
  icon?: LucideIcon;
  progress?: {
    current: number;
    target: number;
    label: string;
  };
}

export function MetricCard({ title, value, subtitle, badge, icon: Icon, progress }: MetricCardProps) {
  const getBadgeClass = (variant?: BadgeVariant) => {
    switch (variant) {
      case 'positive':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
      case 'warning':
        return 'bg-amber-50 text-amber-700 border-amber-200/60';
      case 'accent':
        return 'bg-blue-50 text-blue-700 border-blue-200/60';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs hover:border-slate-300 transition-all">
      <div className="flex items-start justify-between">
        <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
          {title}
        </div>
        {Icon && (
          <div className="p-1.5 rounded-md bg-slate-50 text-slate-400 border border-slate-100">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-2 flex items-baseline justify-between">
        <div className="text-2xl font-bold text-slate-900 tracking-tight">
          {value}
        </div>
        {badge && (
          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getBadgeClass(badge.variant)}`}>
            {badge.text}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1 text-xs text-slate-500 leading-normal">
          {subtitle}
        </p>
      )}

      {progress && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          <div className="flex justify-between text-[11px] font-medium text-slate-500 mb-1">
            <span>{progress.label}</span>
            <span>{Math.round((progress.current / progress.target) * 100)}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-blue-600 h-1.5 rounded-full transition-all"
              style={{ width: `${Math.min(100, Math.round((progress.current / progress.target) * 100))}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
