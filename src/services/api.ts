import { supabase } from '@/lib/supabase';
import type { Video, VideoCategory, Subscriber, ContactMessage, Feedback, NotificationCampaign, SiteSettings, AdminUser } from '@/types';

export const videoService = {
  async getPublished(limit = 12, offset = 0, categorySlug?: string, featured?: boolean): Promise<Video[]> {
    const { data, error } = await supabase.rpc('get_published_videos', { p_limit: limit, p_offset: offset, p_category_slug: categorySlug, p_featured: featured ?? null });
    if (error) throw error; return (data ?? []).map(row => ({ ...row, video_categories: row.category_name ? { name: row.category_name, slug: row.category_slug ?? '', color: row.category_color ?? null } : undefined })) as unknown as Video[];
  },
  async getPublishedCount(categorySlug?: string, featured?: boolean): Promise<number> {
    const { data, error } = await supabase.rpc('count_published_videos', { p_category_slug: categorySlug, p_featured: featured ?? null });
    if (error) throw error; return data as number;
  },
  async getBySlug(slug: string): Promise<Video | null> {
    const { data, error } = await supabase.from('videos').select('*, video_categories(*)').eq('slug', slug).eq('status', 'published').single();
    if (error) { if (error.code === 'PGRST116') return null; throw error; }
    return data as Video;
  },
  async getFeatured(): Promise<Video | null> {
    const { data, error } = await supabase.from('videos').select('*, video_categories(*)').eq('status', 'published').eq('featured', true).order('published_at', { ascending: false }).limit(1).single();
    if (error) { if (error.code === 'PGRST116') return null; throw error; }
    return data as Video;
  },
  async getCategories(): Promise<VideoCategory[]> {
    const { data, error } = await supabase.from('video_categories').select('*').order('name');
    if (error) throw error; return data as VideoCategory[];
  },
  async incrementView(videoId: string): Promise<void> { const { error } = await supabase.rpc('increment_video_view', { p_video_id: videoId }); if (error) throw error; },
  async search(query: string, limit = 12): Promise<Video[]> {
    const { data, error } = await supabase.from('videos').select('*, video_categories(*)').eq('status', 'published').or(`title.ilike.%${query}%,description.ilike.%${query}%`).order('published_at', { ascending: false }).limit(limit);
    if (error) throw error; return data as Video[];
  },
};

export const categoryService = {
  async getAll(): Promise<VideoCategory[]> { const { data, error } = await supabase.from('video_categories').select('*').order('name'); if (error) throw error; return data as VideoCategory[]; },
  async getBySlug(slug: string): Promise<VideoCategory | null> { const { data, error } = await supabase.from('video_categories').select('*').eq('slug', slug).single(); if (error) { if (error.code === 'PGRST116') return null; throw error; } return data as VideoCategory; },
};

export const subscriberService = {
  async subscribe(email: string, preferences?: Record<string, boolean>): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/subscriber-management/subscribe`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` }, body: JSON.stringify({ email, preferences }),
    });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Failed to subscribe'); return data;
  },
  async confirm(token: string): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/subscriber-management/confirm`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` }, body: JSON.stringify({ token }),
    });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Failed to confirm'); return data;
  },
  async unsubscribe(email: string): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/subscriber-management/unsubscribe`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` }, body: JSON.stringify({ email }),
    });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Failed to unsubscribe'); return data;
  },
};

export const contactService = {
  async submit(data: { name: string; email: string; subject: string; message: string }): Promise<{ success: boolean; id: string }> {
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/contact-form`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` }, body: JSON.stringify(data),
    });
    const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Failed to submit message'); return result;
  },
};

export const feedbackService = {
  async submit(payload: { category: 'suggestion' | 'bug' | 'website_experience' | 'content' | 'other'; rating: number; message: string; email?: string; page_context?: string }): Promise<Feedback> {
    const { data, error } = await supabase.from('feedback').insert({ ...payload, user_agent: navigator.userAgent }).select().single();
    if (error) throw error; return data as Feedback;
  },
};

export const siteSettingsService = {
  async get(key: string): Promise<string | null> { const { data, error } = await supabase.from('site_settings').select('value').eq('key', key).single(); if (error) { if (error.code === 'PGRST116') return null; throw error; } return data?.value ?? null; },
  async getAll(): Promise<Record<string, string>> { const { data, error } = await supabase.from('site_settings').select('key, value'); if (error) throw error; return (data as SiteSettings[]).reduce((acc, item) => { if (item.value) acc[item.key] = item.value; return acc; }, {} as Record<string, string>); },
};

export const adminVideoService = {
  async getAll(filters?: { status?: Video['status']; category_id?: string; search?: string }): Promise<Video[]> {
    let query = supabase.from('videos').select('*, video_categories(name, slug, color)').order('created_at', { ascending: false });
    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.category_id) query = query.eq('category_id', filters.category_id);
    if (filters?.search) query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    const { data, error } = await query; if (error) throw error; return data as Video[];
  },
  async getById(id: string): Promise<Video | null> { const { data, error } = await supabase.from('videos').select('*, video_categories(*)').eq('id', id).single(); if (error) { if (error.code === 'PGRST116') return null; throw error; } return data as Video; },
  async create(video: Omit<Video, 'id' | 'created_at' | 'updated_at' | 'view_count' | 'created_by' | 'video_categories'>): Promise<Video> {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!authData.user) throw new Error('You must be signed in to create a video.');
    const { data: admin, error: adminError } = await supabase.from('admin_users').select('id').eq('user_id', authData.user.id).single();
    if (adminError) throw adminError;
    const { data, error } = await supabase.from('videos').insert({ ...video, created_by: admin.id, tags: video.tags || [] }).select().single();
    if (error) throw error;
    return data as Video;
  },
  async update(id: string, updates: Partial<Omit<Video, 'video_categories'>>): Promise<Video> {
    const { data, error } = await supabase.from('videos').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single();
    if (error) throw error;
    return data as Video;
  },
  async delete(id: string): Promise<void> { const { error } = await supabase.from('videos').delete().eq('id', id); if (error) throw error; },
  async publish(id: string): Promise<Video> { return this.update(id, { status: 'published', published_at: new Date().toISOString() }); },
  async unpublish(id: string): Promise<Video> { return this.update(id, { status: 'draft', published_at: null }); },
  async schedule(id: string, scheduledAt: string): Promise<Video> { return this.update(id, { status: 'scheduled', scheduled_at: scheduledAt }); },
};

export const adminCategoryService = {
  async getAll(): Promise<VideoCategory[]> { const { data, error } = await supabase.from('video_categories').select('*').order('name'); if (error) throw error; return data as VideoCategory[]; },
  async create(category: Omit<VideoCategory, 'id' | 'created_at' | 'updated_at'>): Promise<VideoCategory> { const { data, error } = await supabase.from('video_categories').insert(category).select().single(); if (error) throw error; return data as VideoCategory; },
  async update(id: string, updates: Partial<VideoCategory>): Promise<VideoCategory> { const { data, error } = await supabase.from('video_categories').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single(); if (error) throw error; return data as VideoCategory; },
  async delete(id: string): Promise<void> { const { error } = await supabase.from('video_categories').delete().eq('id', id); if (error) throw error; },
};

export const adminSubscriberService = {
  async getAll(filters?: { status?: Subscriber['status']; search?: string }): Promise<Subscriber[]> {
    let query = supabase.from('subscribers').select('*').order('created_at', { ascending: false });
    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.search) query = query.ilike('email', `%${filters.search}%`);
    const { data, error } = await query; if (error) throw error; return data as unknown as Subscriber[];
  },
  async getCounts(): Promise<Record<string, number>> { const { data, error } = await supabase.rpc('get_subscriber_counts'); if (error) throw error; return (data as { status: string; count: number }[]).reduce((acc, item) => { acc[item.status] = item.count; return acc; }, {} as Record<string, number>); },
  async updateStatus(id: string, status: Subscriber['status']): Promise<void> { const updates: Partial<Pick<Subscriber, 'status' | 'confirmed_at' | 'unsubscribed_at' | 'updated_at'>> = { status, updated_at: new Date().toISOString() }; if (status === 'confirmed') updates.confirmed_at = new Date().toISOString(); if (status === 'unsubscribed') updates.unsubscribed_at = new Date().toISOString(); const { error } = await supabase.from('subscribers').update(updates).eq('id', id); if (error) throw error; },
  async delete(id: string): Promise<void> { const { error } = await supabase.from('subscribers').delete().eq('id', id); if (error) throw error; },
};

export const adminMessageService = {
  async getAll(filters?: { status?: ContactMessage['status']; search?: string }): Promise<ContactMessage[]> {
    let query = supabase.from('contact_messages').select('*').order('created_at', { ascending: false });
    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.search) query = query.or(`name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,subject.ilike.%${filters.search}%`);
    const { data, error } = await query; if (error) throw error; return data as ContactMessage[];
  },
  async updateStatus(id: string, status: ContactMessage['status']): Promise<void> { const { error } = await supabase.from('contact_messages').update({ status, updated_at: new Date().toISOString() }).eq('id', id); if (error) throw error; },
  async delete(id: string): Promise<void> { const { error } = await supabase.from('contact_messages').delete().eq('id', id); if (error) throw error; },
};

export const adminFeedbackService = {
  async getAll(filters?: { status?: Feedback['status']; category?: Feedback['category']; search?: string }): Promise<Feedback[]> {
    let query = supabase.from('feedback').select('*').order('created_at', { ascending: false });
    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.category) query = query.eq('category', filters.category);
    if (filters?.search) query = query.or(`message.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
    const { data, error } = await query; if (error) throw error; return data as Feedback[];
  },
  async updateStatus(id: string, status: Feedback['status'], adminNotes?: string): Promise<void> { const { error } = await supabase.from('feedback').update({ status, admin_notes: adminNotes, updated_at: new Date().toISOString() }).eq('id', id); if (error) throw error; },
  async delete(id: string): Promise<void> { const { error } = await supabase.from('feedback').delete().eq('id', id); if (error) throw error; },
};

export const adminCampaignService = {
  async getAll(): Promise<(NotificationCampaign & { videos: { title: string; slug: string; thumbnail_url: string | null } | null })[]> {
    const { data, error } = await supabase.from('notification_campaigns').select('*, videos(title, slug, thumbnail_url)').order('created_at', { ascending: false });
    if (error) throw error;
    return data as (NotificationCampaign & { videos: { title: string; slug: string; thumbnail_url: string | null } | null })[];
  },
  async create(campaign: { video_id?: string | null; subject: string; content: string; status?: NotificationCampaign['status']; recipient_count?: number; scheduled_at?: string | null }): Promise<NotificationCampaign> {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!authData.user) throw new Error('You must be signed in to create a campaign.');
    const { data: admin, error: adminError } = await supabase.from('admin_users').select('id').eq('user_id', authData.user.id).single();
    if (adminError) throw adminError;
    const { data, error } = await supabase.from('notification_campaigns').insert({
      ...campaign,
      video_id: campaign.video_id ?? null,
      scheduled_at: campaign.scheduled_at || null,
      created_by: admin.id,
      sent_count: 0,
      failed_count: 0,
    }).select().single();
    if (error) throw error;
    return data as NotificationCampaign;
  },
  async update(id: string, updates: Partial<Pick<NotificationCampaign, 'video_id' | 'subject' | 'content' | 'status' | 'recipient_count' | 'scheduled_at'>>): Promise<NotificationCampaign> {
    const { data, error } = await supabase.from('notification_campaigns').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single();
    if (error) throw error;
    return data as NotificationCampaign;
  },
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('notification_campaigns').delete().eq('id', id);
    if (error) throw error;
  },
  async send(campaignId: string): Promise<void> { const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-campaign-emails`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` }, body: JSON.stringify({ campaignId }) }); if (!response.ok) { const error = await response.json(); throw new Error(error.error || 'Failed to send campaign'); } },
};

export const adminAnalyticsService = {
  async getSummary(days = 30): Promise<{ event_name: string; count: number; unique_sessions: number }[]> { const { data, error } = await supabase.rpc('get_analytics_summary', { p_days: days }); if (error) throw error; return data as { event_name: string; count: number; unique_sessions: number }[]; },
  async getDaily(days = 30): Promise<{ date: string; event_name: string; count: number }[]> { const { data, error } = await supabase.rpc('get_daily_analytics', { p_days: days }); if (error) throw error; return data as { date: string; event_name: string; count: number }[]; },
};

export const adminAuditService = {
  async getAll(limit = 100): Promise<{ id: string; actor_id: string; action: string; resource_type: string; resource_id: string; metadata: Record<string, unknown>; created_at: string }[]> { const { data, error } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(limit); if (error) throw error; return data as { id: string; actor_id: string; action: string; resource_type: string; resource_id: string; metadata: Record<string, unknown>; created_at: string }[]; },
};

export const adminSettingsService = {
  async getAll(): Promise<SiteSettings[]> { const { data, error } = await supabase.from('site_settings').select('*').order('key'); if (error) throw error; return data as SiteSettings[]; },
  async update(key: string, value: string): Promise<void> { const { error } = await supabase.from('site_settings').upsert({ key, value, updated_at: new Date().toISOString() }); if (error) throw error; },
};