import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Loader2, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '@/utils/helpers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { useAuth } from '@/hooks';

export function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const from = (location.state as { from?: Location })?.from?.pathname || '/admin/dashboard';

  const handleSubmit = async (e: React.FormEvent) => { e.preventDefault(); setError(null); setLoading(true); try { await signIn(email, password); setSuccess('Signing in...'); navigate(from, { replace: true }); } catch (err) { setError(err instanceof Error ? err.message : 'Invalid email or password'); } finally { setLoading(false); } };

  return <div className="min-h-screen flex items-center justify-center px-4 py-20 bg-[rgb(var(--color-bg))]"><Card variant="elevated" padding="xl" className="w-full max-w-md"><div className="text-center mb-8"><Link to="/" className="inline-block mb-6"><span className="font-display font-semibold text-2xl text-[rgb(var(--color-text))]">TMT OFFICIAL</span></Link><div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[rgb(var(--color-accent))/0.15] text-[rgb(var(--color-accent))] text-sm font-medium mb-4"><span className="w-2 h-2 rounded-full bg-[rgb(var(--color-accent))]" />Admin Panel</div><h1 className="heading-1 text-2xl mb-2">Sign In</h1><p className="body-md text-[rgb(var(--color-text-muted))]">Enter your credentials to access the dashboard</p></div>{success && <div className="mb-6 p-3 rounded-lg bg-[rgb(var(--color-success))/0.1] border border-[rgb(var(--color-success))/0.2] text-[rgb(var(--color-success))] text-sm flex items-center gap-2"><CheckCircle className="w-5 h-5 flex-shrink-0" />{success}</div>}<form onSubmit={handleSubmit} className="space-y-5">{error && <div className="flex items-center gap-2 p-3 rounded-lg bg-[rgb(var(--color-error))/0.1] border border-[rgb(var(--color-error))/0.2] text-[rgb(var(--color-error))] text-sm"><AlertCircle className="w-5 h-5 flex-shrink-0" />{error}</div>}<Input type="email" label="Email" placeholder="admin@tmtofficial.com" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" disabled={loading} /><div className="relative"><Input type={showPassword ? 'text' : 'password'} label="Password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" disabled={loading} /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-[calc(100% - 2.5rem)] text-[rgb(var(--color-text-subtle))] hover:text-[rgb(var(--color-text))] transition-colors" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button></div><Button type="submit" className="w-full" size="lg" loading={loading}>{loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}</Button></form><p className="mt-6 text-center body-sm text-[rgb(var(--color-text-subtle))]"><Link to="/" className="underline hover:text-[rgb(var(--color-accent))]">← Back to Website</Link></p></Card></div>;
}