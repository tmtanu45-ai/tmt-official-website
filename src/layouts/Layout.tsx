import { Outlet, useLocation } from 'react-router-dom';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { useEffect } from 'react';
import { trackPageView } from '@/lib/analytics';

export function Layout() {
  const location = useLocation();
  useEffect(() => { trackPageView(location.pathname); window.scrollTo(0, 0); }, [location.pathname]);
  return <div className="min-h-screen flex flex-col"><Navigation /><main className="flex-1 pt-[var(--nav-height)]" id="main-content"><Outlet /></main><Footer /></div>;
}