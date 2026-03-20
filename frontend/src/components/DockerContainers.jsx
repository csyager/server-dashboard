import { Card, CardHeader, CardTitle } from './Card';
import { StatBadge } from './StatBadge';
import { formatBytes } from '@/lib/utils';

function stateVariant(state) {
  if (state === 'running') return 'ok';
  if (state === 'exited') return 'neutral';
  return 'warn';
}

export function DockerContainers({ containers }) {
  if (!containers) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Docker</CardTitle>
        <span className="text-xs text-slate-400">
          {containers.filter((c) => c.state === 'running').length} running
        </span>
      </CardHeader>
      <div className="max-h-64 xl:max-h-none xl:flex-1 xl:min-h-0 overflow-y-auto space-y-2">
        {containers.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between py-1.5 border-b border-surface-600 last:border-0"
          >
            <div className="min-w-0">
              <p className="text-sm text-slate-200 font-medium truncate">{c.name}</p>
              <p className="text-xs text-slate-500 font-mono truncate">{c.image}</p>
            </div>
            <div className="flex items-center gap-3 ml-4 shrink-0">
              {c.stats && (
                <span className="text-xs text-slate-400">
                  {formatBytes(c.stats.memUsed)} · {c.stats.cpuPercent}% CPU
                </span>
              )}
              <StatBadge variant={stateVariant(c.state)}>{c.state}</StatBadge>
            </div>
          </div>
        ))}
        {containers.length === 0 && (
          <p className="text-sm text-slate-500 py-2">No containers found</p>
        )}
      </div>
    </Card>
  );
}
