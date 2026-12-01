import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/utils/helpers';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> { variant?: 'default' | 'success' | 'warning' | 'error' | 'accent'; size?: 'sm' | 'md'; dot?: boolean; }
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', dot, children, ...props }, ref) => {
    const variantClasses = { default: 'bg-[rgb(var(--color-glass))] border border-[rgb(var(--color-glass-border))] text-[rgb(var(--color-text-muted))]', success: 'bg-[rgb(var(--color-success))/0.15] border border-[rgb(var(--color-success))/0.3] text-[rgb(var(--color-success))]', warning: 'bg-[rgb(var(--color-warning))/0.15] border border-[rgb(var(--color-warning))/0.3] text-[rgb(var(--color-warning))]', error: 'bg-[rgb(var(--color-error))/0.15] border border-[rgb(var(--color-error))/0.3] text-[rgb(var(--color-error))]', accent: 'bg-[rgb(var(--color-accent))/0.15] border border-[rgb(var(--color-accent))/0.3] text-[rgb(var(--color-accent))]' };
    const sizeClasses = { sm: 'px-2 py-0.5 text-xs', md: 'px-2.5 py-1 text-xs' };
    return <span ref={ref} className={cn('inline-flex items-center gap-1.5 rounded-full font-medium', variantClasses[variant], sizeClasses[size], className)} {...props}>{dot && <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />}{children}</span>;
  }
);
Badge.displayName = 'Badge';