import { cn } from '@/lib/utils';

/**
 * Simple hover tooltip. Wrap any element and provide `content` to show on hover.
 * The tooltip appears above the trigger by default.
 *
 * align:
 *   'center' (default) — tooltip centred on trigger
 *   'left'             — tooltip left-aligned with trigger (use when trigger is near the left edge)
 *   'right'            — tooltip right-aligned with trigger (use when trigger is near the right edge)
 *
 * Usage:
 *   <Tooltip content={<>Some <b>rich</b> content</>} align="left">
 *     <span>hover me</span>
 *   </Tooltip>
 */
export function Tooltip({ content, children, className, align = 'center' }) {
  const positionClass = {
    center: 'left-1/2 -translate-x-1/2',
    left:   'left-0',
    right:  'right-0',
  }[align];

  const arrowClass = {
    center: 'left-1/2 -translate-x-1/2',
    left:   'left-3',
    right:  'right-3',
  }[align];

  return (
    <span className={cn('relative group/tooltip inline-flex', className)}>
      {children}
      <span
        className={cn(
          'absolute bottom-full mb-2 z-50',
          positionClass,
          'w-max max-w-xs',
          'bg-surface-700 border border-surface-600 rounded-lg px-3 py-2 shadow-xl',
          'text-xs text-slate-200 leading-relaxed',
          'invisible opacity-0 group-hover/tooltip:visible group-hover/tooltip:opacity-100',
          'transition-opacity duration-150',
          'pointer-events-none'
        )}
      >
        {content}
        <span className={cn('absolute top-full border-4 border-transparent border-t-surface-600', arrowClass)} />
      </span>
    </span>
  );
}
