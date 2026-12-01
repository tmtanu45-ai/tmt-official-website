import { useState, useEffect } from 'react';
import { Plus, Loader2, Edit, Trash2, X } from 'lucide-react';
import { cn } from '@/utils/helpers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminCategoryService } from '@/services/api';
import type { VideoCategory } from '@/types';

export function AdminCategories() {
  const [categories, setCategories] = useState<VideoCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<VideoCategory | null>(null);
  const [formData, setFormData] = useState({ name: '', slug: '', description: '', color: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { adminCategoryService.getAll().then(c => { setCategories(c); setLoading(false); }).catch(() => setLoading(false)); }, []);

  const handleSubmit = async (e: React.FormEvent) => { e.preventDefault(); setError(null); setSaving(true); try { if (editing) await adminCategoryService.update(editing.id, formData); else await adminCategoryService.create(formData); setShowForm(false); setEditing(null); setFormData({ name: '', slug: '', description: '', color: '' }); fetchCategories(); } catch (err) { setError(err instanceof Error ? err.message : 'Failed to save category'); } finally { setSaving(false); } };

  const fetchCategories = () => { adminCategoryService.getAll().then(setCategories).catch(console.error); };

  const handleDelete = async (id: string) => { if (!confirm('Delete this category?')) return; try { await adminCategoryService.delete(id); fetchCategories(); } catch (err) { alert('Failed to delete category'); } };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-12 h-12 animate-spin text-[rgb(var(--color-accent))]" /></div>;

  return <div className="space-y-6"><div className="flex items-center justify-between"><h1 className="heading-1 text-3xl">Categories</h1><Button onClick={() => { setEditing(null); setFormData({ name: '', slug: '', description: '', color: '' }); setShowForm(true); }}><Plus className="w-5 h-5 mr-2" />Add Category</Button></div>{showForm && <Card variant="elevated" padding="lg"><form onSubmit={handleSubmit} className="space-y-4"><div className="flex items-center justify-between mb-4"><h2 className="heading-2 text-xl">{editing ? 'Edit Category' : 'New Category'}</h2><Button type="button" variant="ghost" size="sm" onClick={() => { setShowForm(false); setEditing(null); }}><X className="w-5 h-5" /></Button></div>{error && <div className="p-3 rounded-lg bg-[rgb(var(--color-error))/0.1] border border-[rgb(var(--color-error))/0.2] text-[rgb(var(--color-error))] text-sm">{error}</div>}<div className="grid md:grid-cols-2 gap-4"><Input label="Name" name="name" value={formData.name} onChange={e => setFormData({ ...formData, [e.target.name]: e.target.value })} required /><Input label="Slug" name="slug" value={formData.slug} onChange={e => setFormData({ ...formData, [e.target.name]: e.target.value })} required placeholder="auto-generated" /></div><Input label="Description" name="description" value={formData.description} onChange={e => setFormData({ ...formData, [e.target.name]: e.target.value })} placeholder="Optional description" /><Input label="Color" name="color" value={formData.color} onChange={e => setFormData({ ...formData, [e.target.name]: e.target.value })} type="color" placeholder="#8b5cf6" /><div className="flex justify-end gap-3 pt-4 border-t border-[rgb(var(--color-glass-border))]"><Button variant="secondary" type="button" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button><Button type="submit" loading={saving}>{saving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Category'}</Button></div></form></Card>}<Card variant="elevated" padding="none"><div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b border-[rgb(var(--color-glass-border))]"><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Color</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Name</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Slug</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Description</th><th className="px-4 py-3 text-left text-xs font-medium text-[rgb(var(--color-text-subtle))] uppercase tracking-wider">Actions</th></tr></thead><tbody className="divide-y divide-[rgb(var(--color-glass-border))]">{categories.map(c => <tr key={c.id} className="hover:bg-[rgb(var(--color-glass-hover))]"><td className="px-4 py-3"><span className="w-6 h-6 rounded inline-block" style={{ backgroundColor: c.color || '#8b5cf6' }}></span></td><td className="px-4 py-3 font-medium">{c.name}</td><td className="px-4 py-3 text-sm font-mono">{c.slug}</td><td className="px-4 py-3 text-[rgb(var(--color-text-muted))] max-w-xs truncate">{c.description || '—'}</td><td className="px-4 py-3"><div className="flex items-center gap-2"><Button variant="ghost" size="sm" onClick={() => { setEditing(c); setFormData({ name: c.name, slug: c.slug, description: c.description || '', color: c.color || '#8b5cf6' }); setShowForm(true); }} aria-label="Edit"><Edit className="w-4 h-4" /></Button><Button variant="ghost" size="sm" onClick={() => handleDelete(c.id)} aria-label="Delete" className="text-[rgb(var(--color-error))] hover:bg-[rgb(var(--color-error))/0.1]"><Trash2 className="w-4 h-4" /></Button></div></td></tr>)}</tbody></table></div></Card></div>;
}