import { useState } from 'react';
import { Card, CardHeader, CardTitle } from './Card';
import { StatBadge } from './StatBadge';

function serviceVariant(activeState) {
  if (activeState === 'active') return 'ok';
  if (activeState === 'failed') return 'danger';
  if (activeState === 'activating') return 'warn';
  return 'neutral';
}

export function ServicesList({ services }) {
  const [filter, setFilter] = useState('active');

  if (!services) return null;

  const filtered =
    filter === 'all'
      ? services
      : services.filter((s) => s.activeState === filter);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Systemd Services</CardTitle>
        <div className="flex gap-1">
          {['active', 'failed', 'all'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs px-2 py-0.5 rounded-md transition-colors ${
                filter === f
                  ? 'bg-accent text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </CardHeader>
      <div className="max-h-64 xl:max-h-none xl:flex-1 xl:min-h-0 overflow-y-auto space-y-1 pr-1">
        {filtered.map((s) => (
          <div
            key={s.name}
            className="flex items-center justify-between py-1 border-b border-surface-600 last:border-0"
          >
            <div className="min-w-0">
              <p className="text-sm text-slate-200 font-mono truncate">{s.name}</p>
              <p className="text-xs text-slate-500 truncate">{s.description}</p>
            </div>
            <StatBadge variant={serviceVariant(s.activeState)} className="ml-3 shrink-0">
              {s.subState}
            </StatBadge>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-slate-500 py-2">No services match filter</p>
        )}
      </div>
    </Card>
  );
}
