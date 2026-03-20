import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardHeader, CardTitle } from './Card';
import { formatBytes } from '@/lib/utils';

export function NetworkChart({ history, iface }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Network{iface ? ` — ${iface}` : ''}</CardTitle>
      </CardHeader>
      <div className="h-[200px] xl:flex-1 xl:min-h-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={history} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="rxGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="txGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748b' }} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={(v) => formatBytes(v)} />
          <Tooltip
            contentStyle={{ background: '#1e2536', border: '1px solid #2a3347', borderRadius: 8 }}
            labelStyle={{ color: '#94a3b8' }}
            formatter={(v, name) => [formatBytes(v) + '/s', name === 'rx' ? '↓ RX' : '↑ TX']}
          />
          <Legend
            formatter={(v) => (v === 'rx' ? '↓ Download' : '↑ Upload')}
            wrapperStyle={{ fontSize: 11, color: '#94a3b8' }}
          />
          <Area type="monotone" dataKey="rx" stroke="#10b981" strokeWidth={2} fill="url(#rxGrad)" isAnimationActive={false} />
          <Area type="monotone" dataKey="tx" stroke="#f59e0b" strokeWidth={2} fill="url(#txGrad)" isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
      </div>
    </Card>
  );
}
