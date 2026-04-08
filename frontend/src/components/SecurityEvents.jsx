import { Card, CardHeader, CardTitle } from './Card';
import { StatBadge } from './StatBadge';

export function SecurityEvents({ events }) {
  const count = events?.length ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Failed Auth (24h)</CardTitle>
        {events && (
          <StatBadge variant={count > 0 ? 'danger' : 'ok'}>
            {count} {count === 1 ? 'attempt' : 'attempts'}
          </StatBadge>
        )}
      </CardHeader>

      {!events ? (
        <p className="text-sm text-slate-500 py-1">Loading…</p>
      ) : count === 0 ? (
        <p className="text-sm text-emerald-400 py-1">No failed auth attempts in the last 24 hours.</p>
      ) : (
        <div className="max-h-64 xl:max-h-none xl:flex-1 xl:min-h-0 overflow-y-auto space-y-0 pr-1">
          {events.map((e, i) => (
            <div
              key={i}
              className="flex items-center justify-between py-1.5 border-b border-surface-600 last:border-0"
            >
              <div className="min-w-0">
                <p className="text-sm text-slate-200 font-mono truncate">
                  {e.sourceIp}
                  <span className="text-slate-500 mx-1">→</span>
                  <span className="text-red-400">{e.user}</span>
                </p>
                <p className="text-xs text-slate-500">{e.time}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
