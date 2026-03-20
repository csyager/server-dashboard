import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardHeader, CardTitle } from './Card';

function coreColor(load) {
  if (load >= 80) return '#ef4444'; // red
  if (load >= 50) return '#f59e0b'; // amber
  return '#10b981';                 // emerald
}

export function CoreChart({ cores }) {
  if (!cores?.length) return null;

  const data = cores.map((load, i) => ({ name: `C${i}`, load }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>CPU Cores</CardTitle>
        <span className="text-xs text-slate-400">{cores.length} cores</span>
      </CardHeader>
      <div className="h-[200px] xl:flex-1 xl:min-h-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
          <Tooltip
            contentStyle={{ background: '#1e2536', border: '1px solid #2a3347', borderRadius: 8 }}
            labelStyle={{ color: '#94a3b8' }}
            formatter={(v) => [`${v}%`, 'Load']}
            cursor={{ fill: '#2a3347' }}
          />
          <Bar dataKey="load" radius={[3, 3, 0, 0]} isAnimationActive={false}>
            {data.map((entry, i) => (
              <Cell key={i} fill={coreColor(entry.load)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      </div>
    </Card>
  );
}
