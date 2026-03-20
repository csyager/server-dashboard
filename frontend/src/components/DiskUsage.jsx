import { Card, CardHeader, CardTitle } from './Card';
import { StatBadge, variantForPercent } from './StatBadge';
import { Tooltip } from './Tooltip';
import { formatBytes } from '@/lib/utils';

function DiskBar({ pct }) {
  const color =
    pct >= 90 ? 'bg-red-500' : pct >= 75 ? 'bg-yellow-500' : 'bg-emerald-500';
  return (
    <div className="w-full bg-surface-600 rounded-full h-1.5 mt-1">
      <div className={`${color} h-1.5 rounded-full transition-all`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function smartVariant(status) {
  if (!status || status === 'Unknown') return 'neutral';
  if (status === 'Ok') return 'ok';
  return 'danger';
}

// Strip partition number from device path to find the parent disk.
// /dev/sda1 → /dev/sda   /dev/nvme0n1p1 → /dev/nvme0n1
function parentDevice(fsDevice) {
  if (!fsDevice) return null;
  return fsDevice.replace(/p?\d+$/, '');
}

function SmartTooltipContent({ drive }) {
  const { name, device, smartStatus, attributes } = drive;
  return (
    <div className="space-y-1.5">
      <p className="font-medium text-slate-100">{name || device}</p>
      <p className="text-slate-400">
        Status:{' '}
        <span className={smartStatus === 'Ok' ? 'text-emerald-400' : 'text-red-400'}>
          {smartStatus}
        </span>
      </p>
      {attributes?.length > 0 ? (
        <div className="pt-1 border-t border-surface-600 space-y-1">
          <p className="text-slate-500 text-[11px] uppercase tracking-wider">Notable attributes</p>
          {attributes.map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-4">
              <span className={a.failed ? 'text-red-400' : 'text-yellow-400'}>
                {a.name.replace(/_/g, ' ')}
              </span>
              <span className="font-mono text-slate-300">{a.raw}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-slate-500 text-[11px] italic">No detailed attribute data available.</p>
      )}
    </div>
  );
}

export function DiskUsage({ disks, smart }) {
  if (!disks?.length) return null;

  // Map from device path → drive info for quick lookup
  const smartMap = {};
  if (smart?.length) {
    for (const drive of smart) {
      smartMap[drive.device] = drive;
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Disk</CardTitle>
      </CardHeader>
      <div className="max-h-64 xl:max-h-none xl:flex-1 xl:min-h-0 overflow-y-auto space-y-3">
        {disks.map((d) => {
          const parent = parentDevice(d.fs);
          const drive = smartMap[parent] ?? smartMap[d.fs] ?? null;
          const smartStatus = drive?.smartStatus ?? null;

          return (
            <div key={d.mount}>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-slate-300 font-mono truncate">{d.mount}</span>
                  {smartStatus && smartStatus !== 'Unknown' && (
                    <Tooltip content={<SmartTooltipContent drive={drive} />} align="left">
                      <StatBadge variant={smartVariant(smartStatus)}>
                        {smartStatus === 'Ok'
                          ? 'SMART OK'
                          : smartStatus === 'Unknown'
                          ? 'SMART ?'
                          : 'SMART !'}
                      </StatBadge>
                    </Tooltip>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="text-xs text-slate-400">
                    {formatBytes(d.used)} / {formatBytes(d.size)}
                  </span>
                  <StatBadge variant={variantForPercent(d.usePercent)}>
                    {d.usePercent}%
                  </StatBadge>
                </div>
              </div>
              <DiskBar pct={d.usePercent} />
            </div>
          );
        })}
      </div>
    </Card>
  );
}
