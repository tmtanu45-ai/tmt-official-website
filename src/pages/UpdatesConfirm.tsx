import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Loader2, AlertCircle, Mail } from 'lucide-react';
import { cn } from '@/utils/helpers';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';

export function UpdatesConfirm() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (!token) { setStatus('error'); setMessage('Invalid confirmation link. Please request a new one.'); return; }
    const confirmSubscription = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/subscriber-management/confirm`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` }, body: JSON.stringify({ token }) });
        const data = await response.json();
        if (response.ok) { setStatus('success'); setMessage(data.message || 'Subscription confirmed successfully!'); } else { setStatus('error'); setMessage(data.error || 'Failed to confirm subscription'); }
      } catch (err) { setStatus('error'); setMessage('An error occurred. Please try again later.'); }
    };
    confirmSubscription();
  }, []);

  if (status === 'loading') return <div className="min-h-screen flex items-center justify-center px-4 bg-[rgb(var(--color-bg))]"><Card variant="elevated" padding="xl" className="text-center max-w-md"><Loader2 className="w-12 h-12 animate-spin text-[rgb(var(--color-accent))] mx-auto mb-4" /><h2 className="heading-2 text-xl mb-2">Confirming Subscription</h2><p className="body-md text-[rgb(var(--color-text-muted))]">Please wait while we verify your email...</p></Card></div>;

  return <div className="min-h-screen flex items-center justify-center px-4 py-20 bg-[rgb(var(--color-bg))]"><Card variant="elevated" padding="xl" className="text-center max-w-md">{status === 'success' ? <> <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[rgb(var(--color-success))/0.15] text-[rgb(var(--color-success))] mb-4"><Check className="w-8 h-8" /></div><h2 className="heading-2 text-2xl mb-2">Subscription Confirmed!</h2><p className="body-md text-[rgb(var(--color-text-muted))] mb-6">{message}</p><div className="space-y-3"><p className="body-sm text-[rgb(var(--color-text-muted))]">Welcome to TMT OFFICIAL updates!</p><Link to="/" className="btn-primary inline-flex items-center gap-2">Explore the Platform</Link></div> </> : <> <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[rgb(var(--color-error))/0.15] text-[rgb(var(--color-error))] mb-4"><AlertCircle className="w-8 h-8" /></div><h2 className="heading-2 text-2xl mb-2">Confirmation Failed</h2><p className="body-md text-[rgb(var(--color-text-muted))] mb-6">{message}</p><div className="space-y-3"><Link to="/updates" className="btn-primary inline-flex items-center gap-2"><Mail className="w-5 h-5" />Resubscribe</Link><Link to="/" className="btn-secondary inline-flex items-center gap-2">Go Home</Link></div> </>}</Card></div>;
}