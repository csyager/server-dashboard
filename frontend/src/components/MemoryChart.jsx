import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardHeader, CardTitle } from './Card';
import { StatBadge, variantForPercent } from './StatBadge';
import { formatBytes } from '@/lib/utils';

export function MemoryChart({ history, memory }) {
  const usedPct = memory
    ? parseFloat(((memory.used / memory.total) * 100).toFixed(1))
    : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Memory</CardTitle>
        <div className="flex gap-2 items-center">
          <span className="text-xs text-slate-400">
            {memory ? `${formatBytes(memory.used)} / ${formatBytes(memory.total)}` : '—'}
          </span>
          <StatBadge variant={variantForPercent(usedPct)}>{usedPct ?? '—'}%</StatBadge>
        </div>
      </CardHeader>
      <div className="h-[200px] xl:flex-1 xl:min-h-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={history} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748b' }} interval="preserveStartEnd" />
          <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
          <Tooltip
            contentStyle={{ background: '#1e2536', border: '1px solid #2a3347', borderRadius: 8 }}
            labelStyle={{ color: '#94a3b8' }}
            itemStyle={{ color: '#8b5cf6' }}
            formatter={(v) => [`${v}%`, 'Used']}
          />
          <Area
            type="monotone"
            dataKey="mem"
            stroke="#8b5cf6"
            strokeWidth={2}
            fill="url(#memGrad)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
      </div>
      {memory?.swapTotal > 0 && (
        <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
          <span>Swap:</span>
          <span>{formatBytes(memory.swapUsed)} / {formatBytes(memory.swapTotal)}</span>
        </div>
      )}
    </Card>
  );
}
