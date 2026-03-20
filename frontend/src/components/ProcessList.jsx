import { useState } from 'react';
import { Card, CardHeader, CardTitle } from './Card';
import { StatBadge, variantForPercent } from './StatBadge';
import { cn } from '@/lib/utils';

export function ProcessList({ processes }) {
  const [view, setView] = useState('cpu');

  if (!processes) return null;

  const list = view === 'cpu' ? processes.byCpu : processes.byMem;
  const key = view === 'cpu' ? 'cpu' : 'mem';
  const unit = view === 'cpu' ? '% CPU' : '% mem';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Processes</CardTitle>
        <div className="flex rounded-lg overflow-hidden border border-surface-600">
          {['cpu', 'mem'].map((v, i) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                'px-2.5 py-1 text-xs font-medium transition-colors',
                i > 0 && 'border-l border-surface-600',
                view === v
                  ? 'bg-accent text-white'
                  : 'bg-surface-700 text-slate-400 hover:text-slate-200 hover:bg-surface-600'
              )}
            >
              {v.toUpperCase()}
            </button>
          ))}
        </div>
      </CardHeader>
      <div className="max-h-64 xl:max-h-none xl:flex-1 xl:min-h-0 overflow-y-auto space-y-0 pr-1">
        {list?.map((p, i) => (
          <div
            key={p.pid}
            className="flex items-center justify-between py-1.5 border-b border-surface-600 last:border-0"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs text-slate-600 w-4 shrink-0">{i + 1}</span>
              <div className="min-w-0">
                <p className="text-sm text-slate-200 font-medium font-mono truncate">{p.name}</p>
                <p className="text-xs text-slate-500 truncate">{p.user}</p>
              </div>
            </div>
            <StatBadge variant={variantForPercent(p[key])} className="ml-3 shrink-0">
              {p[key]}{unit}
            </StatBadge>
          </div>
        ))}
      </div>
    </Card>
  );
}
