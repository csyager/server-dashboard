import { cn } from '@/lib/utils';

export function Card({ className, children }) {
  return (
    <div className={cn('bg-surface-800 rounded-xl border border-surface-600 p-4 h-full flex flex-col', className)}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children }) {
  return (
    <div className={cn('flex items-center justify-between mb-3', className)}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children }) {
  return (
    <h3 className={cn('text-sm font-medium text-slate-400 uppercase tracking-wider', className)}>
      {children}
    </h3>
  );
}
