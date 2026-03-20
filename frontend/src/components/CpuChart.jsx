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

export function CpuChart({ history, currentLoad }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>CPU</CardTitle>
        <StatBadge variant={variantForPercent(currentLoad)}>
          {currentLoad ?? '—'}%
        </StatBadge>
      </CardHeader>
      <div className="h-[200px] xl:flex-1 xl:min-h-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={history} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748b' }} interval="preserveStartEnd" />
          <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
          <Tooltip
            contentStyle={{ background: '#1e2536', border: '1px solid #2a3347', borderRadius: 8 }}
            labelStyle={{ color: '#94a3b8' }}
            itemStyle={{ color: '#3b82f6' }}
            formatter={(v) => [`${v}%`, 'Load']}
          />
          <Area
            type="monotone"
            dataKey="cpu"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#cpuGrad)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
      </div>
    </Card>
  );
}
