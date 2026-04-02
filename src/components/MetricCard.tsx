import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  variant?: 'teal' | 'amber' | 'muted' | 'default';
  subtitle?: string;
  pulse?: boolean;
}

const variantStyles = {
  teal: 'border-teal/30 shadow-[0_0_15px_hsl(var(--teal)/0.08)]',
  amber: 'border-amber/30 shadow-[0_0_15px_hsl(var(--amber)/0.08)]',
  muted: 'border-border',
  default: 'border-border',
};

const iconBg = {
  teal: 'bg-teal/10 text-teal',
  amber: 'bg-amber/10 text-amber',
  muted: 'bg-muted text-muted-foreground',
  default: 'bg-secondary text-foreground',
};

const valueColor = {
  teal: 'text-teal',
  amber: 'text-amber',
  muted: 'text-muted-foreground',
  default: 'text-foreground',
};

export function MetricCard({ title, value, icon: Icon, variant = 'default', subtitle, pulse }: MetricCardProps) {
  return (
    <div className={cn(
      'bg-card rounded-lg border p-5 transition-all duration-300',
      variantStyles[variant],
    )}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</span>
        <div className={cn('p-2 rounded-lg', iconBg[variant])}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="flex items-end gap-2">
        <span className={cn(
          'text-3xl font-bold font-mono animate-count-up',
          valueColor[variant],
          pulse && 'animate-live-pulse'
        )}>
          {value}
        </span>
        {subtitle && <span className="text-xs text-muted-foreground mb-1">{subtitle}</span>}
      </div>
    </div>
  );
}
