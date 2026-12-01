import { useState, useEffect } from 'react';
import { Loader2, ChevronLeft, ChevronRight, Shield, Key, Bell, Mail, Globe, Palette, Save, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/utils/helpers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Separator } from '@/components/ui/Separator';
import { adminSettingsService } from '@/services/api';
import { useAuth } from '@/hooks';

const SETTINGS_GROUPS = { general: { label: 'General', icon: Globe, keys: ['site_name', 'site_url', 'site_description', 'default_language', 'timezone'] }, security: { label: 'Security', icon: Shield, keys: ['session_timeout', 'max_login_attempts', 'password_min_length', 'require_2fa'] }, notifications: { label: 'Notifications', icon: Bell, keys: ['email_notifications', 'new_user_alert', 'new_message_alert', 'new_feedback_alert'] }, email: { label: 'Email', icon: Mail, keys: ['smtp_host', 'smtp_port', 'smtp_user', 'smtp_password', 'from_email', 'from_name'] }, appearance: { label: 'Appearance', icon: Palette, keys: ['primary_color', 'secondary_color', 'dark_mode_default', 'logo_url', 'favicon_url'] } } as const;

export function AdminSettings() {
  const { adminUser } = useAuth();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<keyof typeof SETTINGS_GROUPS>('general');

  useEffect(() => { adminSettingsService.getAll().then(s => { setSettings(s.reduce((acc, item) => { if (item.value) acc[item.key] = item.value; return acc; }, {} as Record<string, string>)); setLoading(false); }).catch(() => setLoading(false)); }, []);

  const handleChange = (key: string, value: string) => { setSettings(prev => ({ ...prev, [key]: value })); };

  const handleSave = async (key: string) => {
    setSaving(key); setError(null); setSuccess(null);
    try { await adminSettingsService.update(key, settings[key] || ''); setSuccess(`Saved ${key}`); setTimeout(() => setSuccess(null), 3000); } catch (err) { setError(err instanceof Error ? err.message : 'Failed to save'); } finally { setSaving(null); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-12 h-12 animate-spin text-[rgb(var(--color-accent))]" /></div>;

  return <div className="space-y-6"><div className="flex items-center justify-between"><h1 className="heading-1 text-3xl">Settings</h1><p className="body-md text-[rgb(var(--color-text-muted))]">Configure platform settings</p></div><div className="grid lg:grid-cols-4 gap-6"><div className="lg:col-span-1"><Card variant="elevated" padding="lg"><nav className="space-y-2">{Object.entries(SETTINGS_GROUPS).map(([key, group]) => <button key={key} onClick={() => setActiveTab(key as keyof typeof SETTINGS_GROUPS)} className={cn('w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors', activeTab === key ? 'bg-[rgb(var(--color-accent))/0.15] text-[rgb(var(--color-accent))]' : 'text-[rgb(var(--color-text-muted))] hover:text-[rgb(var(--color-text))] hover:bg-[rgb(var(--color-glass-hover))]')}><group.icon className="w-5 h-5 flex-shrink-0" />{group.label}</button>)}</nav></Card></div><div className="lg:col-span-3 space-y-6">{Object.entries(SETTINGS_GROUPS).map(([key, group]) => activeTab === key && <Card variant="elevated" padding="lg" key={key}><div className="flex items-center gap-3 mb-6"><group.icon className="w-10 h-10 rounded-xl bg-[rgb(var(--color-accent))/0.15] flex items-center justify-center text-[rgb(var(--color-accent))]" /><div><h2 className="heading-2 text-xl">{group.label}</h2><p className="body-sm text-[rgb(var(--color-text-muted))]">Configure {group.label.toLowerCase()} settings</p></div></div><div className="space-y-4">{group.keys.map(settingKey => { const isSecret = settingKey.includes('password') || settingKey.includes('secret') || settingKey.includes('key'); return <SettingInput key={settingKey} keyName={settingKey} value={settings[settingKey] || ''} onChange={setSettings} onSave={async (k) => { try { await adminSettingsService.update(k, settings[k] || ''); } catch (err) { console.error('Failed to save:', err); } }} saving={false} isSecret={isSecret} />; })}</div></Card>)}</div></div>{adminUser && <Card variant="elevated" padding="lg"><div className="flex items-center gap-3 mb-6"><Shield className="w-10 h-10 rounded-xl bg-[rgb(var(--color-accent))/0.15] flex items-center justify-center text-[rgb(var(--color-accent))]" /><div><h2 className="heading-2 text-xl">Admin Account</h2><p className="body-sm text-[rgb(var(--color-text-muted))]">Manage your admin account</p></div></div><div className="space-y-4"><div className="grid md:grid-cols-2 gap-4"><Input label="Email" value={adminUser.profiles?.email || ''} disabled /><Input label="Role" value={adminUser.role} disabled /></div><Button variant="secondary">Change Password</Button></div></Card>}</div>;

function SettingInput({ keyName, value, onChange, onSave, saving, isSecret }: { keyName: string; value: string; onChange: (settings: Record<string, string>) => void; onSave: (key: string) => Promise<void>; saving: boolean; isSecret: boolean }) { const [showValue, setShowValue] = useState(false); const displayValue = isSecret && !showValue ? '••••••••' : value; return <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-xl bg-[rgb(var(--color-glass))] border border-[rgb(var(--color-glass-border))]"><div className="flex-1"><label className="block text-xs font-medium text-[rgb(var(--color-text-subtle))] mb-1">{keyName.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</label><div className="flex items-center gap-2"><input type={isSecret && !showValue ? 'password' : 'text'} value={displayValue} onChange={e => onChange({ [keyName]: e.target.value })} className="glass-input flex-1" disabled={isSecret && !showValue} />{isSecret && <Button variant="ghost" size="sm" onClick={() => setShowValue(!showValue)}>{showValue ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</Button>}</div></div><Button size="sm" onClick={() => onSave(keyName)} loading={saving}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4 mr-1" />Save</>}</Button></div>; }
}
