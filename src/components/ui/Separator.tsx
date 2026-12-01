import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/utils/helpers';

export interface SeparatorProps extends HTMLAttributes<HTMLHRElement> { orientation?: 'horizontal' | 'vertical'; variant?: 'default' | 'gradient'; }
export const Separator = forwardRef<HTMLHRElement, SeparatorProps>(
  ({ className, orientation = 'horizontal', variant = 'default', ...props }, ref) => (
    <hr ref={ref} className={cn('border-0', orientation === 'horizontal' ? 'w-full h-[0.5px]' : 'h-full w-[0.5px]', variant === 'default' ? 'bg-gradient-to-r from-transparent via-[rgb(var(--color-glass-border))] to-transparent' : 'bg-gradient-to-b from-[rgb(var(--color-accent))] to-[rgb(var(--color-accent-hover))]', className)} role="separator" {...props} />
  )
);
Separator.displayName = 'Separator';