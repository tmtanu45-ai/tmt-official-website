import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { BarChart3, ChevronLeft, ChevronRight, FileText, FolderGit2, LayoutDashboard, LogOut, Mail, Menu, MessageSquare, Settings, Users, Video } from 'lucide-react';
import { useAuth } from '@/hooks';
import { cn } from '@/utils/helpers';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';

const ADMIN_NAV = [
  { label: 'Overview', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Videos', href: '/admin/videos', icon: Video },
  { label: 'Categories', href: '/admin/categories', icon: FolderGit2 },
  { label: 'Subscribers', href: '/admin/subscribers', icon: Users },
  { label: 'Campaigns', href: '/admin/campaigns', icon: Mail },
  { label: 'Messages', href: '/admin/messages', icon: MessageSquare },
  { label: 'Feedback', href: '/admin/feedback', icon: FileText },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Content', href: '/admin/content', icon: FileText },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
  { label: 'Audit Logs', href: '/admin/audit-logs', icon: Settings },
];

export function AdminLayout() {
  const location = useLocation();
  const { adminUser, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const handleResize = () => { if (window.innerWidth >= 1024) setSidebarOpen(false); };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-[rgb(var(--color-bg))] flex">
      <aside className={cn('fixed lg:relative inset-y-0 left-0 z-50 bg-[rgb(var(--color-bg-elevated))] border-r border-[rgb(var(--color-glass-border))] transition-all duration-300 flex flex-col', collapsed ? 'w-20' : 'w-64', sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')}>
        <div className={cn('flex items-center justify-between h-16 px-4 border-b border-[rgb(var(--color-glass-border))]', collapsed && 'justify-center')}>
          <Link to="/admin/dashboard" className="font-semibold text-xl whitespace-nowrap" aria-label="Admin Dashboard">{collapsed ? 'TMT' : 'TMT OFFICIAL'}</Link>
          {!collapsed && <Button variant="ghost" size="sm" onClick={() => setCollapsed(true)} aria-label="Collapse sidebar"><ChevronLeft className="w-5 h-5" /></Button>}
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Admin navigation">
          {ADMIN_NAV.map(item => (
            <NavLink key={item.href} to={item.href} className={({ isActive }) => cn('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium', isActive ? 'bg-[rgb(var(--color-accent))]/15 text-[rgb(var(--color-accent))]' : 'text-[rgb(var(--color-text-muted))] hover:bg-[rgb(var(--color-glass-hover))]', collapsed && 'justify-center')} aria-current={location.pathname === item.href ? 'page' : undefined}>
              <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />{!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>
        <div className={cn('p-4 border-t border-[rgb(var(--color-glass-border))]', collapsed && 'text-center')}>
          {collapsed ? <Button variant="ghost" size="sm" onClick={() => setCollapsed(false)} aria-label="Expand sidebar"><ChevronRight className="w-5 h-5" /></Button> : <>
            <div className="flex items-center gap-3 mb-3">
              <Avatar name={adminUser?.profiles?.full_name || 'Admin'} size="md" src={adminUser?.profiles?.avatar_url || undefined} />
              <div className="flex-1 min-w-0"><p className="font-medium text-sm truncate">{adminUser?.profiles?.full_name || 'Administrator'}</p><p className="text-xs text-[rgb(var(--color-text-subtle))]">{adminUser?.role}</p></div>
            </div>
            <Button variant="secondary" onClick={signOut} className="w-full" size="sm"><LogOut className="w-4 h-4 mr-2" />Logout</Button>
          </>}
        </div>
      </aside>
      {sidebarOpen && <button type="button" className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu" />}
      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-[rgb(var(--color-bg))]/80 backdrop-blur border-b border-[rgb(var(--color-glass-border))]">
          <div className="flex items-center justify-between h-16 px-4 lg:px-8">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(true)} className="lg:hidden" aria-label="Open menu"><Menu className="w-6 h-6" /></Button>
              <h1 className="font-semibold text-xl hidden sm:block">{ADMIN_NAV.find(n => location.pathname === n.href || (n.href !== '/admin/dashboard' && location.pathname.startsWith(n.href)))?.label || 'Dashboard'}</h1>
            </div>
            <Link to="/" className="text-sm" target="_blank" rel="noopener noreferrer">View Site</Link>
          </div>
        </header>
        <div className="p-6 lg:p-8"><Outlet /></div>
      </main>
    </div>
  );
}
