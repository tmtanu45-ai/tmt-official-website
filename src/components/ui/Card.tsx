import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/utils/helpers';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'interactive';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { className, variant = 'default', padding = 'md', children, ...props }, ref
) {
  const variants = { default: 'glass-card', elevated: 'glass-elevated rounded-2xl', interactive: 'glass-card hover:shadow-[var(--shadow-glass-lg)] hover:-translate-y-1' };
  const paddings = { none: '', sm: 'p-4', md: 'p-6', lg: 'p-8', xl: 'p-10' };
  return <div ref={ref} className={cn(variants[variant], paddings[padding], className)} {...props}>{children}</div>;
});
Card.displayName = 'Card';

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardHeader({ className, children, ...props }, ref) {
  return <div ref={ref} className={cn('mb-4', className)} {...props}>{children}</div>;
});
CardHeader.displayName = 'CardHeader';

type CardTitleProps = HTMLAttributes<HTMLHeadingElement> & { as?: 'h1' | 'h2' | 'h3' | 'h4' };
export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle({ className, as: Component = 'h3', children, ...props }, ref) {
  return <Component ref={ref} className={cn('heading-3 text-lg', className)} {...props}>{children}</Component>;
});
CardTitle.displayName = 'CardTitle';

export const CardDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(function CardDescription({ className, children, ...props }, ref) {
  return <p ref={ref} className={cn('body-sm text-[rgb(var(--color-text-muted))]', className)} {...props}>{children}</p>;
});
CardDescription.displayName = 'CardDescription';

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardContent({ className, children, ...props }, ref) {
  return <div ref={ref} className={cn(className)} {...props}>{children}</div>;
});
CardContent.displayName = 'CardContent';

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardFooter({ className, children, ...props }, ref) {
  return <div ref={ref} className={cn('mt-4 pt-4 border-t border-[rgb(var(--color-glass-border))] flex items-center gap-3', className)} {...props}>{children}</div>;
});
CardFooter.displayName = 'CardFooter';
