import { createContext, useContext, useState, ReactNode } from 'react';
import { cn } from '@/utils/helpers';

interface TabsContextValue { value: string; onChange: (value: string) => void; }
const TabsContext = createContext<TabsContextValue | null>(null);
function useTabsContext() { const context = useContext(TabsContext); if (!context) throw new Error('Tabs components must be used within Tabs'); return context; }

export function Tabs({ defaultValue, children, className, onChange }: { defaultValue: string; children: ReactNode; className?: string; onChange?: (value: string) => void }) {
  const [value, setValue] = useState(defaultValue);
  const handleChange = (newValue: string) => { setValue(newValue); onChange?.(newValue); };
  return <TabsContext.Provider value={{ value, onChange: handleChange }}><div className={cn(className)}>{children}</div></TabsContext.Provider>;
}

export function TabsList({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex items-center gap-1 p-1 bg-[rgb(var(--color-glass))] rounded-xl border border-[rgb(var(--color-glass-border))]', className)} role="tablist">{children}</div>;
}

export function TabsTrigger({ value, children, className, disabled }: { value: string; children: ReactNode; className?: string; disabled?: boolean }) {
  const { value: currentValue, onChange } = useTabsContext();
  const isActive = currentValue === value;
  return <button role="tab" aria-selected={isActive} aria-disabled={disabled} disabled={disabled} onClick={() => !disabled && onChange(value)} className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-all', isActive ? 'bg-[rgb(var(--color-accent))] text-white shadow-[var(--shadow-glass)]' : 'text-[rgb(var(--color-text-muted))] hover:text-[rgb(var(--color-text))] hover:bg-[rgb(var(--color-glass-hover))]', disabled && 'opacity-50 cursor-not-allowed', className)}>{children}</button>;
}

export function TabsContent({ value, children, className }: { value: string; children: ReactNode; className?: string }) {
  const { value: currentValue } = useTabsContext();
  if (currentValue !== value) return null;
  return <div className={cn('mt-4', className)} role="tabpanel">{children}</div>;
}