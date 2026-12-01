export type ClassValue = string | number | boolean | null | undefined | ClassValue[] | Record<string, unknown>;

export function cn(...values: unknown[]): string {
  const classes: string[] = [];
  const add = (value: unknown): void => {
    if (!value || value === true) return;
    if (typeof value === 'string' || typeof value === 'number') { classes.push(String(value)); return; }
    if (Array.isArray(value)) { value.forEach(add); return; }
    if (typeof value === 'object') {
      for (const [key, enabled] of Object.entries(value as Record<string, unknown>)) if (enabled) classes.push(key);
    }
  };
  values.forEach(add);
  return classes.join(' ');
}

export function formatDate(value: string | Date | null | undefined, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }): string {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('en-IN', options).format(date);
}

export function formatRelativeTime(value: string | Date | null | undefined): string {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [['year',31536000],['month',2592000],['week',604800],['day',86400],['hour',3600],['minute',60],['second',1]];
  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [unit, size] of units) if (Math.abs(seconds) >= size || unit === 'second') return formatter.format(Math.round(seconds / size), unit);
  return '';
}

export function getVideoId(url: string | null | undefined, _platform?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'youtu.be') return parsed.pathname.slice(1) || null;
    if (parsed.hostname.endsWith('youtube.com')) {
      if (parsed.pathname === '/watch') return parsed.searchParams.get('v');
      return parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? null;
    }
    if (parsed.hostname.endsWith('vimeo.com')) return parsed.pathname.match(/\/(\d+)/)?.[1] ?? null;
  } catch { return null; }
  return null;
}
