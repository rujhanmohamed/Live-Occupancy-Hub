import { cn } from '@/lib/utils';

type StatusVariant = 'inside' | 'on_break' | 'away' | 'out' | 'in' | 'present' | 'late' | 'absent' | 'half_day' | 'online' | 'offline';

const variants: Record<StatusVariant, string> = {
  inside: 'bg-teal/15 text-teal border-teal/30',
  on_break: 'bg-amber/15 text-amber border-amber/30',
  away: 'bg-muted text-muted-foreground border-border',
  out: 'bg-muted text-muted-foreground border-border',
  in: 'bg-teal/15 text-teal border-teal/30',
  present: 'bg-teal/15 text-teal border-teal/30',
  late: 'bg-amber/15 text-amber border-amber/30',
  absent: 'bg-danger/15 text-danger border-danger/30',
  half_day: 'bg-amber/15 text-amber border-amber/30',
  online: 'bg-teal/15 text-teal border-teal/30',
  offline: 'bg-danger/15 text-danger border-danger/30',
};

const labels: Record<StatusVariant, string> = {
  inside: 'Inside',
  on_break: 'On Break',
  away: 'Away',
  out: 'Out',
  in: 'IN',
  present: 'Present',
  late: 'Late',
  absent: 'Absent',
  half_day: 'Half Day',
  online: 'Online',
  offline: 'Offline',
};

export function StatusBadge({ variant, className }: { variant: StatusVariant; className?: string }) {
  return (
    <span className={cn(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border font-mono',
      variants[variant],
      className
    )}>
      {labels[variant]}
    </span>
  );
}
