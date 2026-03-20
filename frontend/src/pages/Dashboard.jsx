import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { usePolling } from '@/hooks/usePolling';
import { CpuChart } from '@/components/CpuChart';
import { MemoryChart } from '@/components/MemoryChart';
import { NetworkChart } from '@/components/NetworkChart';
import { CoreChart } from '@/components/CoreChart';
import { DiskUsage } from '@/components/DiskUsage';
import { DockerContainers } from '@/components/DockerContainers';
import { ServicesList } from '@/components/ServicesList';
import { ProcessList } from '@/components/ProcessList';
import { SecurityEvents } from '@/components/SecurityEvents';
import { UptimeBadge } from '@/components/UptimeBadge';
import { TimeControls } from '@/components/TimeControls';
import { Logo } from '@/components/Logo';

const SLOW_INTERVAL = 10000;

export function Dashboard({ onLogout }) {
  const [windowSec, setWindowSec] = useState(180);
  const [stepSec, setStepSec] = useState(3);

  // Unified history: array of { time, cpu, mem, rx, tx }
  const [history, setHistory] = useState([]);
  const [snapshot, setSnapshot] = useState(null);
  const maxPoints = Math.ceil(windowSec / stepSec);

  // Fetch historical data when window or step changes
  useEffect(() => {
    api.getHistory(windowSec, stepSec).then(setHistory).catch(() => setHistory([]));
  }, [windowSec, stepSec]);

  // Live polling at the selected step interval
  useEffect(() => {
    async function poll() {
      try {
        const [snap, nets] = await Promise.all([
          api.getSnapshot(),
          api.getNetwork(),
        ]);
        setSnapshot(snap);

        const primary = nets?.[0];
        const time = new Date().toLocaleTimeString('en-GB', { hour12: false });
        const point = {
          time,
          cpu: snap.cpu.totalLoad,
          mem: parseFloat(((snap.memory.used / snap.memory.total) * 100).toFixed(1)),
          rx: primary?.rxSec ?? 0,
          tx: primary?.txSec ?? 0,
        };

        setHistory((prev) => [...prev.slice(-(maxPoints - 1)), point]);
      } catch {
        // silently retry on next interval
      }
    }

    poll();
    const id = setInterval(poll, stepSec * 1000);
    return () => clearInterval(id);
  }, [stepSec, maxPoints]);

  const { data: disks } = usePolling(useCallback(() => api.getDisk(), []), SLOW_INTERVAL);
  const { data: smart } = usePolling(useCallback(() => api.getSmart(), []), SLOW_INTERVAL);
  const { data: containers } = usePolling(useCallback(() => api.getContainers(), []), SLOW_INTERVAL);
  const { data: services } = usePolling(useCallback(() => api.getServices(), []), SLOW_INTERVAL);
  const { data: processes } = usePolling(useCallback(() => api.getProcesses(), []), 30000);
  const { data: securityEvents } = usePolling(useCallback(() => api.getSecurityEvents(), []), 30000);

  // Derive per-metric slices from unified history
  const cpuHistory = history.map(({ time, cpu }) => ({ time, cpu }));
  const memHistory = history.map(({ time, mem }) => ({ time, mem }));
  const netHistory = history.map(({ time, rx, tx }) => ({ time, rx, tx }));

  return (
    <div className="flex flex-col p-4 md:p-6 gap-4 xl:h-screen xl:overflow-hidden">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <Logo size={36} glow />
          <div>
            <h1 className="text-lg font-semibold text-slate-100">Debian Server</h1>
            <UptimeBadge uptime={snapshot?.uptime} temperature={snapshot?.temperature} />
          </div>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <TimeControls
            window={windowSec}
            step={stepSec}
            onWindowChange={setWindowSec}
            onStepChange={setStepSec}
          />
          <button
            onClick={onLogout}
            className="text-xs text-slate-500 hover:text-slate-300 transition-colors px-3 py-1.5 rounded-md hover:bg-surface-700"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Metrics grid */}
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 xl:grid-rows-4 gap-4">

        {/* Row 1: time-series charts */}
        <CpuChart history={cpuHistory} currentLoad={snapshot?.cpu.totalLoad} />
        <MemoryChart history={memHistory} memory={snapshot?.memory} />
        <NetworkChart history={netHistory} iface={snapshot?.iface} />

        {/* Row 2: per-core + processes */}
        <CoreChart cores={snapshot?.cpu.cores} />
        <div className="md:col-span-2 xl:col-span-2">
          <ProcessList processes={processes} />
        </div>

        {/* Row 3: disk + docker */}
        <DiskUsage disks={disks} smart={smart} />
        <div className="md:col-span-2">
          <DockerContainers containers={containers} />
        </div>

        {/* Row 4: security + services */}
        <SecurityEvents events={securityEvents} />
        <div className="md:col-span-2">
          <ServicesList services={services} />
        </div>

      </div>
    </div>
  );
}
