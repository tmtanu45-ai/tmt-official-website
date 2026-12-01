import { useState, useEffect } from 'react';
import { Search, Filter, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/helpers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { Separator } from '@/components/ui/Separator';
import { videoService, categoryService } from '@/services/api';
import type { Video, VideoCategory } from '@/types';

export function Videos() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [categories, setCategories] = useState<VideoCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const PAGE_SIZE = 12;

  useEffect(() => { categoryService.getAll().then(setCategories).catch(console.error); }, []);

  useEffect(() => { const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300); return () => clearTimeout(timer); }, [searchQuery]);

  useEffect(() => { setCurrentPage(1); fetchVideos(true); }, [selectedCategory, debouncedSearch]);

  const fetchVideos = async (reset = false) => {
    try { if (reset) setLoading(true); else setLoadingMore(true);
      const page = reset ? 1 : currentPage; const offset = (page - 1) * PAGE_SIZE;
      const [data, count] = await Promise.all([videoService.getPublished(PAGE_SIZE, offset, selectedCategory || undefined), videoService.getPublishedCount(selectedCategory || undefined)]);
      if (reset) setVideos(data); else setVideos(prev => [...prev, ...data]);
      setTotalCount(count);
    } catch (error) { console.error('Failed to load videos:', error); }
    finally { setLoading(false); setLoadingMore(false); }
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const hasMore = currentPage < totalPages;
  const handleLoadMore = () => setCurrentPage(prev => prev + 1);
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value);
  const clearFilters = () => { setSelectedCategory(null); setSearchQuery(''); setDebouncedSearch(''); };

  return <div className="min-h-screen"><section className="relative min-h-[40vh] flex items-center justify-center overflow-hidden"><div className="absolute inset-0 bg-gradient-to-b from-[rgb(var(--color-bg))] via-transparent to-[rgb(var(--color-bg-elevated))]" /><div className="container-main relative z-10 py-16 lg:py-24 text-center"><Badge variant="accent" className="mb-4" dot>Video Library</Badge><h1 className="heading-1 text-4xl sm:text-5xl lg:text-6xl mb-4">Explore All Videos</h1><p className="body-lg text-xl max-w-2xl mx-auto text-[rgb(var(--color-text-muted))]">Curated content from our channels and partners. Filter by category or search to find what you need.</p></div></section><section className="section bg-[rgb(var(--color-bg-elevated))]"><div className="container-main"><div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8"><div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto"><div className="relative flex-1 max-w-xs"><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgb(var(--color-text-subtle))]" aria-hidden="true" /><Input type="search" placeholder="Search videos..." value={searchQuery} onChange={handleSearch} className="pl-12" aria-label="Search videos" /></div><div className="flex items-center gap-2"><Filter className="w-5 h-5 text-[rgb(var(--color-text-subtle))]" aria-hidden="true" /><select value={selectedCategory || ''} onChange={e => setSelectedCategory(e.target.value || null)} className="glass-input py-3 pr-10 appearance-none bg-no-repeat bg-right" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23a0a0aa\' stroke-width=\'2\'%3E%3Cpath d=\'M6 9l6 6 6-6\'/%3E%3C/svg%3E")', backgroundSize: '16px' }} aria-label="Filter by category"><option value="">All Categories</option>{categories.map(cat => <option key={cat.id} value={cat.slug}>{cat.name}</option>)}</select></div></div>{(selectedCategory || searchQuery) && <Button variant="ghost" size="sm" onClick={clearFilters} className="whitespace-nowrap">Clear filters</Button>}</div><div className="flex items-center justify-between mb-6"><p className="body-md text-[rgb(var(--color-text-muted))]">{totalCount} {totalCount === 1 ? 'video' : 'videos'} found{selectedCategory && <><span className="mx-2">·</span><Badge variant="accent" size="sm">{categories.find(c => c.slug === selectedCategory)?.name}</Badge></>}{debouncedSearch && <><span className="mx-2">·</span><Badge variant="default" size="sm">"{debouncedSearch}"</Badge></>}</p></div>{loading ? <VideoGridSkeleton count={6} /> : videos.length === 0 ? <EmptyState onClear={clearFilters} /> : <><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" role="list">{videos.map((video, index) => <VideoCard key={video.id} video={video} index={index} />)}</div>{hasMore && <div className="text-center mt-12"><Button variant="secondary" size="lg" onClick={handleLoadMore} loading={loadingMore} className="w-full sm:w-auto min-w-[200px]">{loadingMore ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Load More Videos'}</Button></div>}{totalPages > 1 && !hasMore && <Pagination current={currentPage} total={totalPages} onChange={setCurrentPage} />}</>}</div></section></div>;
}

function VideoCard({ video, index }: { video: Video; index: number }) { const reducedMotion = false; return <article className="glass-card group overflow-hidden" style={{ animationDelay: reducedMotion ? '0ms' : `${index * 80}ms` }} role="listitem"><a href={`/videos/${video.slug}`} className="block h-full" aria-label={`View ${video.title}`}><div className="relative aspect-video overflow-hidden">{video.thumbnail_url ? <img src={video.thumbnail_url} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" /> : <div className="w-full h-full flex items-center justify-center bg-[rgb(var(--color-glass))]"><svg className="w-16 h-16 text-[rgb(var(--color-text-muted))]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="5 3 19 12 5 21 5 3" /></svg></div>}<div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--color-bg))]/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4"><div className="w-full flex items-center justify-between"><div className="flex items-center gap-2"><svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3" /></svg><span className="text-sm font-medium text-white">Watch Video</span></div><svg className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-1 group-hover:translate-x-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7" /></svg></div></div>{video.featured && <Badge variant="accent" className="absolute top-3 left-3" size="sm">Featured</Badge>}{video.video_categories && <Badge variant="default" className="absolute top-3 right-3" size="sm">{video.video_categories.name}</Badge>}</div><div className="p-5"><div className="flex items-center gap-2 mb-2"><Badge variant="default" size="sm">{video.platform}</Badge><span className="caption text-[rgb(var(--color-text-subtle))]">{video.published_at ? new Date(video.published_at).toLocaleDateString() : 'Draft'}</span></div><h3 className="heading-3 text-lg mb-2 line-clamp-2 group-hover:text-[rgb(var(--color-accent))] transition-colors">{video.title}</h3>{video.description && <p className="body-sm line-clamp-2">{video.description}</p>}</div></a></article>; }

function VideoGridSkeleton({ count }: { count: number }) { return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true" aria-label="Loading videos">{Array.from({ length: count }).map((_, i) => <div key={i} className="glass-card overflow-hidden animate-pulse"><div className="aspect-video bg-[rgb(var(--color-glass))]" /><div className="p-5 space-y-3"><div className="h-4 bg-[rgb(var(--color-glass))] rounded w-1/4" /><div className="h-6 bg-[rgb(var(--color-glass))] rounded w-3/4" /><div className="h-4 bg-[rgb(var(--color-glass))] rounded w-1/2" /></div></div>)}</div>; }

function EmptyState({ onClear }: { onClear: () => void }) { return <div className="text-center py-20"><div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[rgb(var(--color-glass))] border border-[rgb(var(--color-glass-border))] flex items-center justify-center"><svg className="w-10 h-10 text-[rgb(var(--color-text-subtle))]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg></div><h3 className="heading-2 text-xl mb-2">No videos found</h3><p className="body-md text-[rgb(var(--color-text-muted))] mb-6">Try adjusting your filters or search terms.</p><Button variant="secondary" onClick={onClear}>Clear Filters</Button></div>; }

function Pagination({ current, total, onChange }: { current: number; total: number; onChange: (page: number) => void }) { const pages = Array.from({ length: total }, (_, i) => i + 1); const visiblePages = pages.filter(p => p === 1 || p === total || (p >= current - 1 && p <= current + 1)); return <nav className="flex items-center justify-center gap-2 mt-12" aria-label="Pagination"><Button variant="ghost" size="sm" onClick={() => onChange(current - 1)} disabled={current === 1} aria-label="Previous page"><ChevronLeft className="w-5 h-5" /></Button>{visiblePages.map((page, index) => { const prevPage = visiblePages[index - 1]; if (prevPage && page - prevPage > 1) return <span key={`ellipsis-${page}`} className="px-2 text-[rgb(var(--color-text-subtle))]">…</span>; return <Button key={page} variant={page === current ? 'primary' : 'ghost'} size="sm" onClick={() => onChange(page)} aria-label={`Page ${page}`} aria-current={page === current ? 'page' : undefined}>{page}</Button>; })}<Button variant="ghost" size="sm" onClick={() => onChange(current + 1)} disabled={current === total} aria-label="Next page"><ChevronRight className="w-5 h-5" /></Button></nav>; }