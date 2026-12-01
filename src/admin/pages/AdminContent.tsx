import { useState, useEffect } from 'react';
import { Plus, Loader2, ChevronLeft, ChevronRight, Edit, Trash2, Eye, Image, Globe, FileText, Save } from 'lucide-react';
import { cn } from '@/utils/helpers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminSettingsService } from '@/services/api';

const EDITABLE_KEYS = ['hero_headline', 'hero_description', 'hero_cta_primary', 'hero_cta_secondary', 'about_title', 'about_description', 'about_mission', 'about_vision', 'contact_email', 'contact_address', 'social_github', 'social_twitter', 'social_linkedin', 'social_youtube', 'site_title', 'site_description', 'meta_keywords'] as const;

export function AdminContent() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => { adminSettingsService.getAll().then(s => { setSettings(s.reduce((acc, item) => { if (item.value) acc[item.key] = item.value; return acc; }, {} as Record<string, string>)); setLoading(false); }).catch(() => setLoading(false)); }, []);

  const handleChange = (key: string, value: string) => { setSettings(prev => ({ ...prev, [key]: value })); };

  const handleSave = async (key: string) => {
    setSaving(key); setError(null); setSuccess(null);
    try { await adminSettingsService.update(key, settings[key] || ''); setSuccess(`Saved ${key}`); setTimeout(() => setSuccess(null), 3000); } catch (err) { setError(err instanceof Error ? err.message : 'Failed to save'); } finally { setSaving(null); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-12 h-12 animate-spin text-[rgb(var(--color-accent))]" /></div>;

  return <div className="space-y-6"><div className="flex items-center justify-between"><h1 className="heading-1 text-3xl">Site Content</h1><p className="body-md text-[rgb(var(--color-text-muted))}">Manage editable site content</p></div><div className="grid lg:grid-cols-2 gap-6">{EDITABLE_KEYS.map(key => <ContentEditor key={key} keyName={key} value={settings[key] || ''} onChange={handleChange} onSave={handleSave} saving={saving === key} error={error} success={success} />)}</div></div>;

function ContentEditor({ keyName, value, onChange, onSave, saving, error, success }: { keyName: string; value: string; onChange: (key: string, value: string) => void; onSave: (key: string) => void; saving: boolean; error: string | null; success: string | null }) { const isLongText = ['hero_description', 'about_description', 'about_mission', 'about_vision'].includes(keyName); return <Card variant="elevated" padding="lg"><div className="flex items-start justify-between mb-4"><div><span className="font-mono text-sm text-[rgb(var(--color-accent))]">{keyName}</span><h3 className="heading-3 text-lg mt-1">{keyName.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</h3></div>{error && <div className="text-sm text-[rgb(var(--color-error))]">{error}</div>}{success && <div className="text-sm text-[rgb(var(--color-success))]">{success}</div>}</div>{isLongText ? <Textarea value={value} onChange={e => onChange(keyName, e.target.value)} rows={6} className="mb-4" /> : <Input value={value} onChange={e => onChange(keyName, e.target.value)} className="mb-4" />}<div className="flex items-center gap-2"><Button size="sm" onClick={() => onSave(keyName)} loading={saving}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4 mr-1" />Save</>}</Button><span className="text-xs text-[rgb(var(--color-text-subtle))]">Auto-saves on blur</span></div></Card>; }
}
