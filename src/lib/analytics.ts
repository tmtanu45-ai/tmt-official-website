import { supabase } from '@/lib/supabase';

let sessionId: string | null = null;

function getSessionId(): string {
  if (!sessionId) { sessionId = crypto.randomUUID(); try { sessionStorage.setItem('tmt-session-id', sessionId); } catch {} }
  return sessionId;
}

export async function trackEvent(eventName: string, properties: Record<string, unknown> = {}): Promise<void> {
  try {
    const { error } = await supabase.from('analytics_events').insert({
      event_name: eventName, properties: properties as import('@/lib/database.types').Json, session_id: getSessionId(), user_id: null,
      page_url: typeof window !== 'undefined' ? window.location.href : '',
      referrer: typeof document !== 'undefined' ? document.referrer : null,
      user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
    });
    if (error) console.warn('Analytics tracking failed:', error);
  } catch (e) { console.warn('Analytics error:', e); }
}

export const trackPageView = (pageName: string) => trackEvent('page_view', { page: pageName });
export const trackVideoClick = (videoId: string, videoTitle: string, position: string) => trackEvent('video_click', { video_id: videoId, video_title: videoTitle, position });
export const trackVideoPlay = (videoId: string, videoTitle: string) => trackEvent('video_play', { video_id: videoId, video_title: videoTitle });
export const trackCTAClick = (ctaName: string, location: string) => trackEvent('cta_click', { cta_name: ctaName, location });
export const trackSubscription = (source: string) => trackEvent('subscription', { source });
export const trackContactSubmit = () => trackEvent('contact_submit');
export const trackFeedbackSubmit = (category: string, rating: number) => trackEvent('feedback_submit', { category, rating });
export const trackSearch = (query: string, resultsCount: number) => trackEvent('search', { query, results_count: resultsCount });
export const trackFilterChange = (filterType: string, value: string) => trackEvent('filter_change', { filter_type: filterType, value });
export const trackShare = (platform: string, contentType: string, contentId: string) => trackEvent('share', { platform, content_type: contentType, content_id: contentId });
export const trackDownload = (contentType: string, contentId: string) => trackEvent('download', { content_type: contentType, content_id: contentId });
export const trackError = (errorType: string, message: string) => trackEvent('error', { error_type: errorType, message });