import { cn } from '@/lib/utils';

const variants = {
  ok: 'bg-emerald-900/50 text-emerald-400 border-emerald-800',
  warn: 'bg-yellow-900/50 text-yellow-400 border-yellow-800',
  danger: 'bg-red-900/50 text-red-400 border-red-800',
  neutral: 'bg-slate-800 text-slate-400 border-slate-700',
};

export function StatBadge({ variant = 'neutral', children }) {
  return (
    <span className={cn('text-xs px-2 py-0.5 rounded-full border font-medium', variants[variant])}>
      {children}
    </span>
  );
}

export function variantForPercent(pct) {
  if (pct >= 90) return 'danger';
  if (pct >= 75) return 'warn';
  return 'ok';
}
