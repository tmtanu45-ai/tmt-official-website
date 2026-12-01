import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Loader2, ChevronLeft, ChevronRight, Filter, MoreVertical, Edit, Trash2, Eye, Calendar, Clock } from 'lucide-react';
import { cn } from '@/utils/helpers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Separator } from '@/components/ui/Separator';
import { adminVideoService, adminCategoryService } from '@/services/api';
import type { Video, VideoCategory } from '@/types';

const STATUS_OPTIONS = ['all', 'published', 'draft', 'scheduled'] as const;

export function AdminVideos() {
  const navigate = useNavigate();
  const [videos, setVideos] = useState<Video[]>([]);
  const [categories, setCategories] = useState<VideoCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<typeof STATUS_OPTIONS[number]>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const PAGE_SIZE = 20;

  useEffect(() => { adminCategoryService.getAll().then(setCategories).catch(console.error); }, []);

  useEffect(() => { fetchVideos(); }, [currentPage, searchQuery, statusFilter, categoryFilter]);

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const data = await adminVideoService.getAll({ status: statusFilter !== 'all' ? statusFilter : undefined, category_id: categoryFilter || undefined, search: searchQuery || undefined });
      setVideos(data);
      setTotalCount(data.length);
    } catch (error) { console.error('Failed to load videos:', error); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => { if (!confirm('Delete this video?')) return; try { await adminVideoService.delete(id); fetchVideos(); } catch (err) { alert('Failed to delete video'); } };

  const handlePublish = async (id: string) => { try { await adminVideoService.publish(id); fetchVideos(); } catch (err) { alert('Failed to publish video'); } };

  const handleUnpublish = async (id: string) => { try { await adminVideoService.unpublish(id); fetchVideos(); } catch (err) { alert('Failed to unpublish video'); } };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return <div className="space-y-6"><div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"><div><h1 className="heading-1 text-3xl">Videos</h1><p className="body-md text-[rgb(var(--color-text-muted))]">Manage all videos</p></div><Link to="/admin/videos/new" className="btn-primary"><Plus className="w-5 h-5 mr-2" />Add Video</Link></div><Card variant="elevated" padding="none"><div className="p-4 border-b border-[rgb(var(--color-glass-border))]"><div className="flex flex-col lg:flex-row gap-4"><div className="relative flex-1 max-w-xs"><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgb(var(--color-text-subtle))]" /><Input placeholder="Search videos..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-12" /></div><select value={statusFilter} onChange={e => setStatusFilter(e.target.value as typeof statusFilter)} className="glass-input"><option value="all">All Status</option><option value="published">Published</option><option value="draft">Draft</option><option value="scheduled">Scheduled</option></select><select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="glass-input"><option value="">All Categories</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div></div>{loading ? <VideoTableSkeleton /> : <VideoTable videos={videos} onEdit={id => navigate(`/admin/videos/${id}/edit`)} onView={slug => window.open(`/videos/${slug}`, '_blank')} onPublish={handlePublish} onUnpublish={handleUnpublish} onDelete={handleDelete} />}<Pagination current={currentPage} total={totalPages} onChange={setCurrentPage} /></Card></div>; }

function VideoTable({ videos, onEdit, onView, onPublish, onUnpublish, onDelete }: { videos: Video[]; onEdit: (id: string) => void; onView: (slug: string) => void; onPublish: (id: string) => void; onUnpublish: (id: string) => void; onDelete: (id: string) => void }) { if (videos.length === 0) return <div className="p-8 text-center text-[rgb(var(--color-text-subtle))]">No videos found</div>; return <div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b border-[rgb(var(--color-glass-border))]"><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Thumbnail</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Title</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Status</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Category</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Published</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Views</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Actions</th></tr></thead><tbody className="divide-y divide-[rgb(var(--color-glass-border))]">{videos.map(v => <tr key={v.id} className="hover:bg-[rgb(var(--color-glass-hover))]"><td className="px-4 py-3">{v.thumbnail_url ? <img src={v.thumbnail_url} alt="" className="w-16 h-9 rounded object-cover" /> : <div className="w-16 h-9 rounded bg-[rgb(var(--color-glass))] flex items-center justify-center"><svg className="w-4 h-4 text-[rgb(var(--color-text-muted))]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="5 3 19 12 5 21 5 3" /></svg></div>}</td><td className="px-4 py-3"><Link to={`/admin/videos/${v.id}/edit`} className="font-medium hover:text-[rgb(var(--color-accent))]">{v.title}</Link></td><td className="px-4 py-3"><Badge variant={v.status === 'published' ? 'success' : v.status === 'scheduled' ? 'warning' : 'default'} size="sm">{v.status}</Badge></td><td className="px-4 py-3">{v.video_categories?.name || '—'}</td><td className="px-4 py-3 text-sm text-[rgb(var(--color-text-muted))]">{v.published_at ? new Date(v.published_at).toLocaleDateString() : '—'}</td><td className="px-4 py-3 text-sm">{v.view_count.toLocaleString()}</td><td className="px-4 py-3"><div className="flex items-center gap-2"><Button variant="ghost" size="sm" onClick={() => onView(v.slug)} aria-label="View"><Eye className="w-4 h-4" /></Button><Button variant="ghost" size="sm" onClick={() => onEdit(v.id)} aria-label="Edit"><Edit className="w-4 h-4" /></Button>{v.status === 'published' ? <Button variant="ghost" size="sm" onClick={() => onUnpublish(v.id)} aria-label="Unpublish"><Clock className="w-4 h-4" /></Button> : <Button variant="ghost" size="sm" onClick={() => onPublish(v.id)} aria-label="Publish"><Calendar className="w-4 h-4" /></Button>}<Button variant="ghost" size="sm" onClick={() => onDelete(v.id)} aria-label="Delete" className="text-[rgb(var(--color-error))] hover:bg-[rgb(var(--color-error))/0.1]"><Trash2 className="w-4 h-4" /></Button></div></td></tr>)}</tbody></table></div>; }

function VideoTableSkeleton() { return <div className="overflow-x-auto"><table className="w-full"><tbody>{Array.from({ length: 5 }).map((_, i) => <tr key={i} className="animate-pulse"><td className="px-4 py-3"><div className="w-16 h-9 rounded bg-[rgb(var(--color-glass))]" /></td><td className="px-4 py-3"><div className="h-4 bg-[rgb(var(--color-glass))] rounded w-3/4" /></td><td className="px-4 py-3"><div className="h-5 bg-[rgb(var(--color-glass))] rounded w-20" /></td><td className="px-4 py-3"><div className="h-4 bg-[rgb(var(--color-glass))] rounded w-24" /></td><td className="px-4 py-3"><div className="h-4 bg-[rgb(var(--color-glass))] rounded w-20" /></td><td className="px-4 py-3"><div className="h-4 bg-[rgb(var(--color-glass))] rounded w-16" /></td><td className="px-4 py-3"><div className="h-8 bg-[rgb(var(--color-glass))] rounded w-32" /></td></tr>)}</tbody></table></div>; }

function Pagination({ current, total, onChange }: { current: number; total: number; onChange: (page: number) => void }) { if (total <= 1) return null; const pages = Array.from({ length: total }, (_, i) => i + 1); const visiblePages = pages.filter(p => p === 1 || p === total || (p >= current - 1 && p <= current + 1)); return <nav className="flex items-center justify-center gap-2 p-4 border-t border-[rgb(var(--color-glass-border))]" aria-label="Pagination"><Button variant="ghost" size="sm" onClick={() => onChange(current - 1)} disabled={current === 1}><ChevronLeft className="w-5 h-5" /></Button>{visiblePages.map((page, index) => { const prevPage = visiblePages[index - 1]; if (prevPage && page - prevPage > 1) return <span key={`ellipsis-${page}`} className="px-2 text-[rgb(var(--color-text-subtle))]">…</span>; return <Button key={page} variant={page === current ? 'primary' : 'ghost'} size="sm" onClick={() => onChange(page)} aria-label={`Page ${page}`} aria-current={page === current ? 'page' : undefined}>{page}</Button>; })}<Button variant="ghost" size="sm" onClick={() => onChange(current + 1)} disabled={current === total}><ChevronRight className="w-5 h-5" /></Button></nav>; }