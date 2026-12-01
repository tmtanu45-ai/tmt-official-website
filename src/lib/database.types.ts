export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: { id: string; user_id: string; role: 'admin' | 'editor'; created_at: string; updated_at: string };
        Insert: { id?: string; user_id: string; role?: 'admin' | 'editor'; created_at?: string; updated_at?: string };
        Update: { id?: string; user_id?: string; role?: 'admin' | 'editor'; created_at?: string; updated_at?: string };
        Relationships: [{ foreignKeyName: 'admin_users_user_id_fkey'; columns: ['user_id']; referencedRelation: 'users'; referencedColumns: ['id'] }];
      };
      video_categories: {
        Row: { id: string; name: string; slug: string; description: string | null; color: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; name: string; slug: string; description?: string | null; color?: string | null; created_at?: string; updated_at?: string };
        Update: { id?: string; name?: string; slug?: string; description?: string | null; color?: string | null; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      videos: {
        Row: { id: string; title: string; slug: string; description: string | null; video_url: string; thumbnail_url: string | null; platform: 'youtube' | 'vimeo' | 'direct' | 'other'; category_id: string | null; status: 'draft' | 'published' | 'scheduled'; featured: boolean; published_at: string | null; scheduled_at: string | null; created_by: string; created_at: string; updated_at: string; view_count: number; tags: string[] };
        Insert: { id?: string; title: string; slug: string; description?: string | null; video_url: string; thumbnail_url?: string | null; platform?: 'youtube' | 'vimeo' | 'direct' | 'other'; category_id?: string | null; status?: 'draft' | 'published' | 'scheduled'; featured?: boolean; published_at?: string | null; scheduled_at?: string | null; created_by: string; created_at?: string; updated_at?: string; view_count?: number; tags?: string[] };
        Update: { id?: string; title?: string; slug?: string; description?: string | null; video_url?: string; thumbnail_url?: string | null; platform?: 'youtube' | 'vimeo' | 'direct' | 'other'; category_id?: string | null; status?: 'draft' | 'published' | 'scheduled'; featured?: boolean; published_at?: string | null; scheduled_at?: string | null; created_by?: string; created_at?: string; updated_at?: string; view_count?: number; tags?: string[] };
        Relationships: [{ foreignKeyName: 'videos_category_id_fkey'; columns: ['category_id']; referencedRelation: 'video_categories'; referencedColumns: ['id'] }, { foreignKeyName: 'videos_created_by_fkey'; columns: ['created_by']; referencedRelation: 'admin_users'; referencedColumns: ['id'] }];
      };
      subscribers: {
        Row: { id: string; email: string; status: 'pending' | 'confirmed' | 'unsubscribed'; preferences: Json; confirmed_at: string | null; unsubscribed_at: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; email: string; status?: 'pending' | 'confirmed' | 'unsubscribed'; preferences?: Json; confirmed_at?: string | null; unsubscribed_at?: string | null; created_at?: string; updated_at?: string };
        Update: { id?: string; email?: string; status?: 'pending' | 'confirmed' | 'unsubscribed'; preferences?: Json; confirmed_at?: string | null; unsubscribed_at?: string | null; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      contact_messages: {
        Row: { id: string; name: string; email: string; subject: string; message: string; status: 'unread' | 'read' | 'archived'; ip_address: string | null; user_agent: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; name: string; email: string; subject: string; message: string; status?: 'unread' | 'read' | 'archived'; ip_address?: string | null; user_agent?: string | null; created_at?: string; updated_at?: string };
        Update: { id?: string; name?: string; email?: string; subject?: string; message?: string; status?: 'unread' | 'read' | 'archived'; ip_address?: string | null; user_agent?: string | null; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      feedback: {
        Row: { id: string; category: 'suggestion' | 'bug' | 'website_experience' | 'content' | 'other'; rating: number; message: string; email: string | null; page_context: string | null; status: 'new' | 'reviewed' | 'archived'; admin_notes: string | null; user_agent: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; category?: 'suggestion' | 'bug' | 'website_experience' | 'content' | 'other'; rating: number; message: string; email?: string | null; page_context?: string | null; status?: 'new' | 'reviewed' | 'archived'; admin_notes?: string | null; user_agent?: string | null; created_at?: string; updated_at?: string };
        Update: { id?: string; category?: 'suggestion' | 'bug' | 'website_experience' | 'content' | 'other'; rating?: number; message?: string; email?: string | null; page_context?: string | null; status?: 'new' | 'reviewed' | 'archived'; admin_notes?: string | null; user_agent?: string | null; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      notification_campaigns: {
        Row: { id: string; video_id: string | null; subject: string; content: string; status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed'; recipient_count: number; sent_count: number; failed_count: number; scheduled_at: string | null; sent_at: string | null; created_by: string; created_at: string; updated_at: string };
        Insert: { id?: string; video_id?: string | null; subject: string; content: string; status?: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed'; recipient_count?: number; sent_count?: number; failed_count?: number; scheduled_at?: string | null; sent_at?: string | null; created_by: string; created_at?: string; updated_at?: string };
        Update: { id?: string; video_id?: string | null; subject?: string; content?: string; status?: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed'; recipient_count?: number; sent_count?: number; failed_count?: number; scheduled_at?: string | null; sent_at?: string | null; created_by?: string; created_at?: string; updated_at?: string };
        Relationships: [{ foreignKeyName: 'notification_campaigns_video_id_fkey'; columns: ['video_id']; referencedRelation: 'videos'; referencedColumns: ['id'] }, { foreignKeyName: 'notification_campaigns_created_by_fkey'; columns: ['created_by']; referencedRelation: 'admin_users'; referencedColumns: ['id'] }];
      };
      site_settings: {
        Row: { id: string; key: string; value: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; key: string; value?: string | null; created_at?: string; updated_at?: string };
        Update: { id?: string; key?: string; value?: string | null; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      analytics_events: {
        Row: { id: string; event_name: string; properties: Json; session_id: string; user_id: string | null; page_url: string; referrer: string | null; user_agent: string | null; created_at: string };
        Insert: { id?: string; event_name: string; properties: Json; session_id: string; user_id?: string | null; page_url: string; referrer?: string | null; user_agent?: string | null; created_at?: string };
        Update: { id?: string; event_name?: string; properties?: Json; session_id?: string; user_id?: string | null; page_url?: string; referrer?: string | null; user_agent?: string | null; created_at?: string };
        Relationships: [];
      };
      audit_logs: {
        Row: { id: string; actor_id: string | null; action: string; resource_type: string; resource_id: string | null; metadata: Json; ip_address: string | null; user_agent: string | null; created_at: string };
        Insert: { id?: string; actor_id?: string | null; action: string; resource_type: string; resource_id?: string | null; metadata?: Json; ip_address?: string | null; user_agent?: string | null; created_at?: string };
        Update: { id?: string; actor_id?: string | null; action?: string; resource_type?: string; resource_id?: string | null; metadata?: Json; ip_address?: string | null; user_agent?: string | null; created_at?: string };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_admin: { Args: { user_id: string }; Returns: boolean };
      is_super_admin: { Args: { user_id: string }; Returns: boolean };
      log_admin_action: { Args: { p_action: string; p_resource_type: string; p_resource_id?: string | null; p_metadata?: Json }; Returns: undefined };
      increment_video_view: { Args: { p_video_id: string }; Returns: undefined };
      get_video_with_category: { Args: { p_video_id: string }; Returns: { id: string; title: string; slug: string; description: string | null; video_url: string; thumbnail_url: string | null; platform: string; status: string; featured: boolean; published_at: string | null; created_at: string; view_count: number; tags: string[]; category_name: string | null; category_slug: string | null; category_color: string | null }[] };
      get_published_videos: { Args: { p_limit?: number; p_offset?: number; p_category_slug?: string | null; p_featured?: boolean | null }; Returns: { id: string; title: string; slug: string; description: string | null; video_url: string; thumbnail_url: string | null; platform: string; category_id: string | null; status: string; featured: boolean; published_at: string | null; created_at: string; view_count: number; tags: string[]; category_name: string | null; category_slug: string | null; category_color: string | null }[] };
      count_published_videos: { Args: { p_category_slug?: string | null; p_featured?: boolean | null }; Returns: number };
      get_subscriber_counts: { Args: Record<PropertyKey, never>; Returns: { status: string; count: number }[] };
      get_analytics_summary: { Args: { p_days?: number }; Returns: { event_name: string; count: number; unique_sessions: number }[] };
      get_daily_analytics: { Args: { p_days?: number }; Returns: { date: string; event_name: string; count: number }[] };
    };
    Enums: { user_role: 'admin' | 'editor'; video_status: 'draft' | 'published' | 'scheduled'; video_platform: 'youtube' | 'vimeo' | 'direct' | 'other'; subscriber_status: 'pending' | 'confirmed' | 'unsubscribed'; message_status: 'unread' | 'read' | 'archived'; feedback_category: 'suggestion' | 'bug' | 'website_experience' | 'content' | 'other'; feedback_status: 'new' | 'reviewed' | 'archived'; campaign_status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed'; };
    CompositeTypes: { [_ in never]: never };
  };
}