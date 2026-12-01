import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/helpers';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string; error?: string; hint?: string; icon?: React.ReactNode;
}
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, icon, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="w-full">
        {label && <label htmlFor={inputId} className="block text-sm font-medium text-[rgb(var(--color-text))] mb-2">{label}</label>}
        <div className="relative">
          {icon && <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[rgb(var(--color-text-subtle))] pointer-events-none">{icon}</div>}
          <input ref={ref} id={inputId} className={cn('glass-input', icon && 'pl-12', error && 'border-[rgb(var(--color-error))] focus:border-[rgb(var(--color-error))] focus:ring-[rgb(var(--color-error))/0.2]', className)} aria-invalid={error ? 'true' : 'false'} aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined} {...props} />
        </div>
        {error && <p id={`${inputId}-error`} className="mt-1.5 text-sm text-[rgb(var(--color-error))]" role="alert">{error}</p>}
        {hint && !error && <p id={`${inputId}-hint`} className="mt-1.5 text-sm text-[rgb(var(--color-text-subtle))]">{hint}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> { label?: string; error?: string; hint?: string; }
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="w-full">
        {label && <label htmlFor={textareaId} className="block text-sm font-medium text-[rgb(var(--color-text))] mb-2">{label}</label>}
        <textarea ref={ref} id={textareaId} className={cn('glass-input min-h-[120px] resize-y', error && 'border-[rgb(var(--color-error))] focus:border-[rgb(var(--color-error))] focus:ring-[rgb(var(--color-error))/0.2]', className)} aria-invalid={error ? 'true' : 'false'} aria-describedby={error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined} {...props} />
        {error && <p id={`${textareaId}-error`} className="mt-1.5 text-sm text-[rgb(var(--color-error))]" role="alert">{error}</p>}
        {hint && !error && <p id={`${textareaId}-hint`} className="mt-1.5 text-sm text-[rgb(var(--color-text-subtle))]">{hint}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';