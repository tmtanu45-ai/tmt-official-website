import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, Search, ArrowLeft, RotateCcw } from 'lucide-react';
import { cn } from '@/utils/helpers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function NotFound() {
  const [searchQuery, setSearchQuery] = useState('');

  return <div className="min-h-screen flex items-center justify-center px-4"><div className="text-center max-w-md"><div className="mb-8"><span className="font-display font-bold text-9xl sm:text-12xl lg:text-16xl text-[rgb(var(--color-text-subtle))] opacity-50">404</span></div><h1 className="heading-1 text-3xl sm:text-4xl mb-4">Page Not Found</h1><p className="body-lg text-[rgb(var(--color-text-muted))] mb-8 max-w-sm mx-auto">Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.</p><div className="space-y-4 max-w-sm mx-auto"><div className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgb(var(--color-text-subtle))]" /><Input type="search" placeholder="Search the site..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-12" onKeyDown={e => { if (e.key === 'Enter' && searchQuery.trim()) window.location.href = `/videos?search=${encodeURIComponent(searchQuery)}`; }} /></div><div className="flex flex-col sm:flex-row items-center justify-center gap-3"><Link to="/" className="btn-primary w-full sm:w-auto"><Home className="w-5 h-5 mr-2" />Go Home</Link><Link to="/videos" className="btn-secondary w-full sm:w-auto">Browse Videos</Link></div><Button variant="ghost" onClick={() => window.history.back()} className="w-full sm:w-auto"><ArrowLeft className="w-5 h-5 mr-2" />Go Back</Button><Button variant="ghost" onClick={() => window.location.reload()} className="w-full sm:w-auto"><RotateCcw className="w-5 h-5 mr-2" />Refresh Page</Button></div><p className="mt-8 text-sm text-[rgb(var(--color-text-subtle))]">If you think this is an error, <a href="/contact" className="underline hover:text-[rgb(var(--color-accent))]">contact us</a>.</p></div></div>;
}