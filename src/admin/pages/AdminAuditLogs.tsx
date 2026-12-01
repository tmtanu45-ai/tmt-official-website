import { useState, useEffect } from 'react';
import { Search, Loader2, ChevronLeft, ChevronRight, Filter, MoreVertical, Clock, User, Database, Settings, Trash2, Edit, Plus, Eye } from 'lucide-react';
import { cn, formatRelativeTime } from '@/utils/helpers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Separator } from '@/components/ui/Separator';
import { adminAuditService } from '@/services/api';

const ACTION_FILTERS = ['all', 'created', 'updated', 'deleted', 'published', 'unpublished', 'login', 'logout', 'settings_changed'] as const;
const RESOURCE_FILTERS = ['all', 'videos', 'categories', 'subscribers', 'campaigns', 'messages', 'feedback', 'settings', 'content'] as const;

export function AdminAuditLogs() {
  const [logs, setLogs] = useState<{ id: string; actor_id: string; action: string; resource_type: string; resource_id: string; metadata: Record<string, unknown>; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<typeof ACTION_FILTERS[number]>('all');
  const [resourceFilter, setResourceFilter] = useState<typeof RESOURCE_FILTERS[number]>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 50;

  useEffect(() => { fetchLogs(); }, [currentPage, searchQuery, actionFilter, resourceFilter]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await adminAuditService.getAll(200);
      setLogs(data);
    } catch (error) { console.error('Failed to load audit logs:', error); }
    finally { setLoading(false); }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = !searchQuery || log.action.toLowerCase().includes(searchQuery.toLowerCase()) || log.resource_type.toLowerCase().includes(searchQuery.toLowerCase()) || log.resource_id.includes(searchQuery);
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    const matchesResource = resourceFilter === 'all' || log.resource_type === resourceFilter;
    return matchesSearch && matchesAction && matchesResource;
  });

  const totalPages = Math.ceil(filteredLogs.length / PAGE_SIZE);
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return <div className="space-y-6"><div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"><div><h1 className="heading-1 text-3xl">Audit Logs</h1><p className="body-md text-[rgb(var(--color-text-muted))]">Track administrative actions</p></div></div><Card variant="elevated" padding="none"><div className="p-4 border-b border-[rgb(var(--color-glass-border))] flex flex-col lg:flex-row gap-4"><div className="relative flex-1 max-w-xs"><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgb(var(--color-text-subtle))]" /><Input placeholder="Search logs..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-12" /></div><select value={actionFilter} onChange={e => setActionFilter(e.target.value as typeof actionFilter)} className="glass-input"><option value="all">All Actions</option>{ACTION_FILTERS.slice(1).map(a => <option key={a} value={a}>{a}</option>)}</select><select value={resourceFilter} onChange={e => setResourceFilter(e.target.value as typeof resourceFilter)} className="glass-input"><option value="all">All Resources</option>{RESOURCE_FILTERS.slice(1).map(r => <option key={r} value={r}>{r}</option>)}</select></div>{loading ? <LogTableSkeleton /> : <LogTable logs={paginatedLogs} />}<LogPagination current={currentPage} total={totalPages} onChange={setCurrentPage} /></Card></div>;

function LogTable({ logs }: { logs: { id: string; actor_id: string; action: string; resource_type: string; resource_id: string; metadata: Record<string, unknown>; created_at: string }[] }) { if (logs.length === 0) return <div className="p-8 text-center text-[rgb(var(--color-text-subtle))]">No audit logs found</div>; return <div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b border-[rgb(var(--color-glass-border))]"><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Actor</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Action</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Resource</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Resource ID</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Metadata</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Timestamp</th></tr></thead><tbody className="divide-y divide-[rgb(var(--color-glass-border))]">{logs.map(log => <tr key={log.id} className="hover:bg-[rgb(var(--color-glass-hover))]"><td className="px-4 py-3"><div className="flex items-center gap-2"><User className="w-4 h-4 text-[rgb(var(--color-text-muted))]" /><span className="font-mono text-sm">{log.actor_id.slice(0, 8)}...</span></div></td><td className="px-4 py-3"><Badge variant="default" size="sm">{log.action}</Badge></td><td className="px-4 py-3"><span className="font-medium">{log.resource_type}</span></td><td className="px-4 py-3"><span className="font-mono text-sm text-[rgb(var(--color-text-muted))]">{log.resource_id.slice(0, 12)}...</span></td><td className="px-4 py-3"><span className="text-sm text-[rgb(var(--color-text-muted))] max-w-xs truncate block">{JSON.stringify(log.metadata).slice(0, 50)}...</span></td><td className="px-4 py-3 text-sm text-[rgb(var(--color-text-muted))]">{formatRelativeTime(log.created_at)}</td></tr>)}</tbody></table></div>; }

function LogTableSkeleton() { return <div className="overflow-x-auto"><table className="w-full"><tbody>{Array.from({ length: 5 }).map((_, i) => <tr key={i} className="animate-pulse"><td className="px-4 py-3"><div className="h-8 bg-[rgb(var(--color-glass))] rounded w-24" /></td><td className="px-4 py-3"><div className="h-5 bg-[rgb(var(--color-glass))] rounded w-20" /></td><td className="px-4 py-3"><div className="h-4 bg-[rgb(var(--color-glass))] rounded w-24" /></td><td className="px-4 py-3"><div className="h-4 bg-[rgb(var(--color-glass))] rounded w-20" /></td><td className="px-4 py-3"><div className="h-4 bg-[rgb(var(--color-glass))] rounded w-32" /></td><td className="px-4 py-3"><div className="h-4 bg-[rgb(var(--color-glass))] rounded w-28" /></td></tr>)}</tbody></table></div>; }

function LogPagination({ current, total, onChange }: { current: number; total: number; onChange: (page: number) => void }) {
  if (total <= 1) return null;
  return (
    <nav className="flex items-center justify-center gap-2 p-4 border-t border-[rgb(var(--color-glass-border))]" aria-label="Pagination">
      <Button variant="ghost" size="sm" onClick={() => onChange(current - 1)} disabled={current <= 1}><ChevronLeft className="w-5 h-5" /></Button>
      <span className="px-4 text-sm text-[rgb(var(--color-text-muted))]">Page {current} of {total}</span>
      <Button variant="ghost" size="sm" onClick={() => onChange(current + 1)} disabled={current >= total}><ChevronRight className="w-5 h-5" /></Button>
    </nav>
  );
}
}
