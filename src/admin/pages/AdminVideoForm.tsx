import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Loader2, ArrowLeft, Calendar, Clock, Globe, Tag, Image } from 'lucide-react';
import { cn } from '@/utils/helpers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Separator } from '@/components/ui/Separator';
import { adminVideoService, adminCategoryService } from '@/services/api';
import type { Video, VideoCategory } from '@/types';

const PLATFORMS = ['youtube', 'vimeo', 'direct', 'other'] as const;

export function AdminVideoForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = !!id;
  const [categories, setCategories] = useState<VideoCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  type VideoFormState = Omit<Partial<Video>, 'tags'> & { tags: string; description: string; thumbnail_url: string; category_id: string; scheduled_at: string };
  const [formData, setFormData] = useState<VideoFormState>({
    title: '', slug: '', description: '', video_url: '', thumbnail_url: '',
    platform: 'youtube', category_id: '', status: 'draft', featured: false,
    scheduled_at: '', tags: '',
  });

  useEffect(() => { adminCategoryService.getAll().then(setCategories).catch(console.error); }, []);
  useEffect(() => { if (isEditing) { setLoading(true); adminVideoService.getById(id!).then(v => { if (v) setFormData({ ...v, description: v.description ?? '', thumbnail_url: v.thumbnail_url ?? '', category_id: v.category_id ?? '', scheduled_at: v.scheduled_at ?? '', tags: v.tags.join(', ') }); setLoading(false); }); } }, [id, isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { const { name, value } = e.target; setFormData(prev => ({ ...prev, [name]: value })); if (name === 'title' && !formData.slug) setFormData(prev => ({ ...prev, slug: value.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '') })); };

  const handleSubmit = async (e: React.FormEvent) => { e.preventDefault(); setError(null); setSaving(true); try { const payload = { title: formData.title ?? '', slug: formData.slug ?? '', description: formData.description || null, video_url: formData.video_url ?? '', thumbnail_url: formData.thumbnail_url || null, platform: formData.platform ?? 'youtube', category_id: formData.category_id || null, status: formData.status ?? 'draft', featured: formData.featured ?? false, published_at: formData.published_at ?? null, scheduled_at: formData.scheduled_at || null, tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean) }; if (isEditing) await adminVideoService.update(id!, payload); else await adminVideoService.create(payload as Omit<Video, 'id' | 'created_at' | 'updated_at' | 'view_count' | 'created_by' | 'video_categories'>); navigate('/admin/videos'); } catch (err) { setError(err instanceof Error ? err.message : 'Failed to save video'); } finally { setSaving(false); } };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-12 h-12 animate-spin text-[rgb(var(--color-accent))]" /></div>;

  return <div className="max-w-4xl mx-auto space-y-6"><div className="flex items-center justify-between"><div><Link to="/admin/videos" className="btn-ghost text-sm mb-2 inline-block"><ArrowLeft className="w-5 h-5 mr-2" />Back</Link><h1 className="heading-1 text-3xl">{isEditing ? 'Edit Video' : 'New Video'}</h1></div></div><Card variant="elevated" padding="lg"><form onSubmit={handleSubmit} className="space-y-6">{error && <div className="p-3 rounded-lg bg-[rgb(var(--color-error))/0.1] border border-[rgb(var(--color-error))/0.2] text-[rgb(var(--color-error))] text-sm">{error}</div>}<div className="grid md:grid-cols-2 gap-6"><Input label="Title" name="title" value={formData.title ?? ''} onChange={handleChange} required placeholder="Video title" /><Input label="Slug" name="slug" value={formData.slug ?? ''} onChange={handleChange} required placeholder="auto-generated from title" /></div><Input label="Video URL" name="video_url" value={formData.video_url ?? ''} onChange={handleChange} required placeholder="https://youtube.com/watch?v=..." /><Textarea label="Description" name="description" value={formData.description ?? ''} onChange={handleChange} rows={4} placeholder="Video description..." /><Input label="Thumbnail URL" name="thumbnail_url" value={formData.thumbnail_url ?? ''} onChange={handleChange} placeholder="https://example.com/thumbnail.jpg (optional)" /><div className="grid md:grid-cols-3 gap-4"><select name="platform" value={formData.platform ?? 'youtube'} onChange={handleChange} className="glass-input"><option value="youtube">YouTube</option><option value="vimeo">Vimeo</option><option value="direct">Direct</option><option value="other">Other</option></select><select name="category_id" value={formData.category_id ?? ''} onChange={handleChange} className="glass-input"><option value="">No Category</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select><select name="status" value={formData.status ?? 'draft'} onChange={handleChange} className="glass-input"><option value="draft">Draft</option><option value="published">Published</option><option value="scheduled">Scheduled</option></select></div>{formData.status === 'scheduled' && <Input type="datetime-local" label="Scheduled At" name="scheduled_at" value={formData.scheduled_at ?? ''} onChange={handleChange} />} <div className="flex items-center gap-4"><label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" name="featured" checked={formData.featured} onChange={e => setFormData(prev => ({ ...prev, featured: e.target.checked }))} className="w-4 h-4 rounded border-[rgb(var(--color-glass-border))] text-[rgb(var(--color-accent))] focus:ring-[rgb(var(--color-accent))] focus:ring-2 bg-[rgb(var(--color-glass))]" />Featured</label><label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" name="tags" checked={false} onChange={() => {}} className="w-4 h-4 rounded border-[rgb(var(--color-glass-border))] text-[rgb(var(--color-accent))] focus:ring-[rgb(var(--color-accent))] focus:ring-2 bg-[rgb(var(--color-glass))]" disabled />Tags (comma separated)</label></div><Input label="Tags" name="tags" value={formData.tags} onChange={handleChange} placeholder="tag1, tag2, tag3" /><div className="pt-4 border-t border-[rgb(var(--color-glass-border))] flex justify-end gap-3"><Button variant="secondary" onClick={() => navigate('/admin/videos')}>Cancel</Button><Button type="submit" loading={saving}>{saving ? <Loader2 className="w-5 h-5 animate-spin" /> : isEditing ? 'Update Video' : 'Create Video'}</Button></div></form></Card></div>;
}