import { formatUptime } from '@/lib/utils';

export function UptimeBadge({ uptime, temperature }) {
  return (
    <div className="flex items-center gap-4 text-sm text-slate-400">
      {uptime != null && (
        <span>
          <span className="text-slate-500 mr-1">uptime</span>
          <span className="text-slate-200">{formatUptime(uptime)}</span>
        </span>
      )}
      {temperature != null && (
        <span>
          <span className="text-slate-500 mr-1">temp</span>
          <span className="text-slate-200">{temperature}°C</span>
        </span>
      )}
    </div>
  );
}
