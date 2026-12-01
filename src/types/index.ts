export interface Video {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  video_url: string;
  thumbnail_url: string | null;
  platform: 'youtube' | 'vimeo' | 'direct' | 'other';
  category_id: string | null;
  status: 'draft' | 'published' | 'scheduled';
  featured: boolean;
  published_at: string | null;
  scheduled_at: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  view_count: number;
  tags: string[];
  video_categories?: VideoCategory;
}

export interface VideoCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  created_at: string;
  updated_at: string;
}

export interface Subscriber {
  id: string;
  email: string;
  status: 'pending' | 'confirmed' | 'unsubscribed';
  preferences: SubscriberPreferences;
  confirmed_at: string | null;
  unsubscribed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubscriberPreferences {
  new_videos: boolean;
  announcements: boolean;
  projects: boolean;
  ai_updates: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  updated_at: string;
}

export interface Feedback {
  id: string;
  category: 'suggestion' | 'bug' | 'website_experience' | 'content' | 'other';
  rating: number;
  message: string;
  email: string | null;
  page_context: string | null;
  status: 'new' | 'reviewed' | 'archived';
  admin_notes: string | null;
  user_agent: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  user_id: string;
  role: 'admin' | 'editor';
  created_at: string;
  updated_at: string;
  profiles?: { email: string; full_name: string | null; avatar_url: string | null };
}

export interface NotificationCampaign {
  id: string;
  video_id: string | null;
  subject: string;
  content: string;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  recipient_count: number;
  sent_count: number;
  failed_count: number;
  scheduled_at: string | null;
  sent_at: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  key: string;
  value: string | null;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsEvent {
  id: string;
  event_name: string;
  properties: Record<string, unknown>;
  session_id: string;
  user_id: string | null;
  page_url: string;
  referrer: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}