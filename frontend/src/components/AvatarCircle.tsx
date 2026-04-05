import { cn } from '@/lib/utils';

export function AvatarCircle({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const colors = [
    'bg-teal/20 text-teal',
    'bg-amber/20 text-amber',
    'bg-primary/20 text-primary',
    'bg-danger/20 text-danger',
    'bg-muted text-muted-foreground',
  ];
  const colorIndex = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % colors.length;
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-12 w-12 text-base' };

  return (
    <div className={cn('rounded-full flex items-center justify-center font-semibold font-mono', sizes[size], colors[colorIndex], className)}>
      {initials}
    </div>
  );
}
