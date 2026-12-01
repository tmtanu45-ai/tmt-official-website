import { createContext, useContext, useState, useCallback, ReactNode, KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils/helpers';
import { Button } from './Button';
import { useReducedMotion } from '@/hooks';

interface ModalContextValue { isOpen: boolean; open: () => void; close: () => void; toggle: () => void; }
const ModalContext = createContext<ModalContextValue | null>(null);
export function useModalContext() { const context = useContext(ModalContext); if (!context) throw new Error('Modal components must be used within ModalProvider'); return context; }

export function ModalProvider({ children, defaultOpen = false }: { children: ReactNode; defaultOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const open = useCallback(() => setIsOpen(true), []); const close = useCallback(() => setIsOpen(false), []); const toggle = useCallback(() => setIsOpen(prev => !prev), []);
  return <ModalContext.Provider value={{ isOpen, open, close, toggle }}>{children}</ModalContext.Provider>;
}

export function Modal({ children, className, size = 'md', closeOnOverlayClick = true, closeOnEscape = true }: { children: ReactNode; className?: string; size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'; closeOnOverlayClick?: boolean; closeOnEscape?: boolean }) {
  const { isOpen, close } = useModalContext(); const reducedMotion = useReducedMotion();
  if (!isOpen) return null;
  const sizeClasses = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-xl', full: 'max-w-4xl' };
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => { if (e.key === 'Escape' && closeOnEscape) close(); };
  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" aria-hidden="true" onClick={closeOnOverlayClick ? close : undefined} style={{ opacity: reducedMotion ? 1 : 0, transition: reducedMotion ? 'none' : 'opacity 200ms ease-out' }} />
      <div className={cn('relative w-full glass-elevated rounded-2xl overflow-hidden animate-scale-in', sizeClasses[size], className)} style={{ animationDuration: reducedMotion ? '0ms' : '200ms' }} onKeyDown={handleKeyDown}>{children}</div>
    </div>
  );
}

export function ModalHeader({ children, className, showClose = true }: { children: ReactNode; className?: string; showClose?: boolean }) {
  const { close } = useModalContext();
  return <div className={cn('flex items-center justify-between p-6 border-b border-[rgb(var(--color-glass-border))]', className)}><div className="flex-1">{children}</div>{showClose && <Button variant="ghost" size="sm" onClick={close} aria-label="Close modal"><X className="w-5 h-5" /></Button>}</div>;
}

export function ModalContent({ children, className }: { children: ReactNode; className?: string }) { return <div className={cn('p-6', className)}>{children}</div>; }
export function ModalFooter({ children, className }: { children: ReactNode; className?: string }) { return <div className={cn('flex items-center justify-end gap-3 p-6 border-t border-[rgb(var(--color-glass-border))]', className)}>{children}</div>; }