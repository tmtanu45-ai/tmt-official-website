import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/utils/helpers';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, icon, iconPosition = 'left', fullWidth, disabled, children, ...props }, ref) => {
    const baseClasses = 'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--color-accent))] focus-visible:ring-offset-2 focus-visible:ring-offset-[rgb(var(--color-bg))] disabled:opacity-50 disabled:cursor-not-allowed';
    const variantClasses = { primary: 'bg-[rgb(var(--color-accent))] text-white hover:bg-[rgb(var(--color-accent-hover))] shadow-[var(--shadow-glass)] hover:shadow-[var(--shadow-glass-lg)]', secondary: 'glass-hover text-[rgb(var(--color-text))]', ghost: 'text-[rgb(var(--color-text-muted))] hover:text-[rgb(var(--color-text))] hover:bg-[rgb(var(--color-glass-hover))]', danger: 'bg-[rgb(var(--color-error))/0.15] text-[rgb(var(--color-error))] hover:bg-[rgb(var(--color-error))/0.25]' };
    const sizeClasses = { sm: 'px-4 py-2 rounded-lg text-sm', md: 'px-6 py-3 rounded-xl text-sm', lg: 'px-8 py-4 rounded-xl text-base' };

    return (
      <button ref={ref} className={cn(baseClasses, variantClasses[variant], sizeClasses[size], fullWidth && 'w-full', className)} disabled={disabled || loading} {...props}>
        {loading ? <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle className="opacity-25" cx="12" cy="12" r="10" strokeWidth="3" /><path className="opacity-75" d="M12 2a10 10 0 0 1 10 10" /></svg> : icon && iconPosition === 'left' ? <span className="flex-shrink-0">{icon}</span> : null}
        {children}
        {icon && iconPosition === 'right' && !loading && <span className="flex-shrink-0">{icon}</span>}
      </button>
    );
  }
);
Button.displayName = 'Button';