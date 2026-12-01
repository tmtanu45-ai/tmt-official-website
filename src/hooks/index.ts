import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { videoService } from '@/services/api';
import type { AdminUser, Video, VideoCategory, Subscriber, ContactMessage, Feedback } from '@/types';

export function useAuth() {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) { setUser({ id: session.user.id, email: session.user.email! }); await checkAdminRole(session.user.id); }
      setLoading(false);
    };
    initAuth();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_, session) => {
      if (session?.user) { setUser({ id: session.user.id, email: session.user.email! }); await checkAdminRole(session.user.id); }
      else { setUser(null); setAdminUser(null); }
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  const checkAdminRole = async (userId: string) => {
    const { data } = await supabase.from('admin_users').select('*').eq('user_id', userId).single();
    if (data) setAdminUser(data as AdminUser);
  };

  const signIn = async (email: string, password: string) => { const { error } = await supabase.auth.signInWithPassword({ email, password }); if (error) throw error; };
  const signOut = async () => { const { error } = await supabase.auth.signOut(); if (error) throw error; };

  return { user, adminUser, loading, signIn, signOut, isAdmin: !!adminUser };
}

export function useVideos(filters?: { category?: string; featured?: boolean; limit?: number; page?: number }) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const fetchVideos = useCallback(async (reset = false) => {
    try {
      setLoading(true);
      const page = reset ? 1 : (filters?.page ?? 1);
      const limit = filters?.limit ?? 12;
      const offset = (page - 1) * limit;
      const [rows, count] = await Promise.all([
        videoService.getPublished(limit, offset, filters?.category, filters?.featured),
        videoService.getPublishedCount(filters?.category, filters?.featured),
      ]);
      if (reset) setVideos(rows); else setVideos(prev => [...prev, ...rows]);
      setTotal(count);
      setHasMore(offset + rows.length < count);
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed to load videos'); }
    finally { setLoading(false); }
  }, [filters?.category, filters?.featured, filters?.limit, filters?.page]);

  useEffect(() => { fetchVideos(true); }, [fetchVideos]);

  return { videos, loading, error, total, hasMore, fetchVideos, refetch: () => fetchVideos(true) };
}

export function useVideo(slug: string) {
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const { data, error } = await supabase.from('videos').select('*, video_categories(*)').eq('slug', slug).eq('status', 'published').single();
        if (error) { if (error.code === 'PGRST116') setVideo(null); else setError(error.message); }
        else setVideo(data as Video);
      } catch { setError('Failed to load video'); }
      finally { setLoading(false); }
    })();
  }, [slug]);

  return { video, loading, error };
}

export function useCategories() {
  const [categories, setCategories] = useState<VideoCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const { data, error } = await supabase.from('video_categories').select('*').order('name');
        if (error) setError(error.message); else setCategories((data ?? []) as VideoCategory[]);
      } catch { setError('Failed to load categories'); }
      finally { setLoading(false); }
    })();
  }, []);

  return { categories, loading, error };
}

export function useFeaturedVideo() {
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const { data, error } = await supabase.from('videos').select('*, video_categories(*)').eq('status', 'published').eq('featured', true).order('published_at', { ascending: false }).limit(1).single();
        if (error) { if (error.code === 'PGRST116') setVideo(null); else setError(error.message); }
        else setVideo(data as Video);
      } catch { setError('Failed to load featured video'); }
      finally { setLoading(false); }
    })();
  }, []);

  return { video, loading, error };
}

export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => { const timer = setTimeout(() => setDebounced(value), delay); return () => clearTimeout(timer); }, [value, delay]);
  return debounced;
}

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => { try { const item = localStorage.getItem(key); return item ? JSON.parse(item) : initialValue; } catch { return initialValue; } });
  const setValue = (value: T) => { try { setStoredValue(value); localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn(`Error setting localStorage key "${key}":`, e); } };
  return [storedValue, setValue];
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => { const media = window.matchMedia(query); if (media.matches !== matches) setMatches(media.matches); const listener = (e: MediaQueryListEvent) => setMatches(e.matches); media.addEventListener('change', listener); return () => media.removeEventListener('change', listener); }, [matches, query]);
  return matches;
}

export function useReducedMotion(): boolean { return useMediaQuery('(prefers-reduced-motion: reduce)'); }

export function useScrollPosition(): number {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => { const handleScroll = () => setScrollY(window.scrollY); window.addEventListener('scroll', handleScroll, { passive: true }); return () => window.removeEventListener('scroll', handleScroll); }, []);
  return scrollY;
}