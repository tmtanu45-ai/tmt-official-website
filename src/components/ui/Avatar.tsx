import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/utils/helpers';

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> { src?: string | null; alt?: string; name?: string; size?: 'sm' | 'md' | 'lg' | 'xl'; }
export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, name, size = 'md', ...props }, ref) => {
    const sizeClasses = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-lg' };
    const initials = name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';
    return <div ref={ref} className={cn('relative inline-flex items-center justify-center rounded-full bg-[rgb(var(--color-glass))] border border-[rgb(var(--color-glass-border))] overflow-hidden', sizeClasses[size], className)} {...props}>{src ? <img src={src} alt={alt || name || 'Avatar'} className="w-full h-full object-cover" /> : <span className="font-medium text-[rgb(var(--color-text))]" aria-hidden="true">{initials}</span>}</div>;
  }
);
Avatar.displayName = 'Avatar';