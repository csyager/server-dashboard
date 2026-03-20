import { cn } from '@/lib/utils';

const WINDOWS = [
  { label: '3m',  seconds: 180 },
  { label: '15m', seconds: 900 },
  { label: '1h',  seconds: 3600 },
];

const STEPS = [
  { label: '3s',  seconds: 3 },
  { label: '10s', seconds: 10 },
  { label: '30s', seconds: 30 },
  { label: '1m',  seconds: 60 },
];

function ButtonGroup({ options, value, onChange }) {
  return (
    <div className="flex rounded-lg overflow-hidden border border-surface-600">
      {options.map((opt, i) => (
        <button
          key={opt.seconds}
          onClick={() => onChange(opt.seconds)}
          className={cn(
            'px-2.5 py-1 text-xs font-medium transition-colors',
            i > 0 && 'border-l border-surface-600',
            value === opt.seconds
              ? 'bg-accent text-white'
              : 'bg-surface-700 text-slate-400 hover:text-slate-200 hover:bg-surface-600'
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function TimeControls({ window, step, onWindowChange, onStepChange }) {
  return (
    <div className="flex items-center gap-4 flex-wrap">
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-500">Window</span>
        <ButtonGroup options={WINDOWS} value={window} onChange={onWindowChange} />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-500">Precision</span>
        <ButtonGroup options={STEPS} value={step} onChange={onStepChange} />
      </div>
    </div>
  );
}
