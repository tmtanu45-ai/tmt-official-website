-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  result BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM admin_users au
    WHERE au.user_id = user_id
    AND au.role IN ('admin', 'editor')
  ) INTO result;
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is super admin
CREATE OR REPLACE FUNCTION is_super_admin(user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  result BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM admin_users au
    WHERE au.user_id = user_id
    AND au.role = 'admin'
  ) INTO result;
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create audit log entry
CREATE OR REPLACE FUNCTION log_admin_action(
  p_action TEXT,
  p_resource_type TEXT,
  p_resource_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO audit_logs (actor_id, action, resource_type, resource_id, metadata, ip_address, user_agent)
  VALUES (
    auth.uid(),
    p_action,
    p_resource_type,
    p_resource_id,
    p_metadata,
    NULL,
    NULL
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to increment video view count
CREATE OR REPLACE FUNCTION increment_video_view(p_video_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE videos
  SET view_count = view_count + 1
  WHERE id = p_video_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get video with category
CREATE OR REPLACE FUNCTION get_video_with_category(p_video_id UUID)
RETURNS TABLE (
  id UUID,
  title TEXT,
  slug TEXT,
  description TEXT,
  video_url TEXT,
  thumbnail_url TEXT,
  platform TEXT,
  status TEXT,
  featured BOOLEAN,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  view_count BIGINT,
  tags TEXT[],
  category_name TEXT,
  category_slug TEXT,
  category_color TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    v.id,
    v.title,
    v.slug,
    v.description,
    v.video_url,
    v.thumbnail_url,
    v.platform,
    v.status,
    v.featured,
    v.published_at,
    v.created_at,
    v.view_count,
    v.tags,
    vc.name,
    vc.slug,
    vc.color
  FROM videos v
  LEFT JOIN video_categories vc ON v.category_id = vc.id
  WHERE v.id = p_video_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get published videos with pagination
CREATE OR REPLACE FUNCTION get_published_videos(
  p_limit INTEGER DEFAULT 12,
  p_offset INTEGER DEFAULT 0,
  p_category_slug TEXT DEFAULT NULL,
  p_featured BOOLEAN DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  slug TEXT,
  description TEXT,
  video_url TEXT,
  thumbnail_url TEXT,
  platform TEXT,
  category_id UUID,
  status TEXT,
  featured BOOLEAN,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  view_count BIGINT,
  tags TEXT[],
  category_name TEXT,
  category_slug TEXT,
  category_color TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    v.id,
    v.title,
    v.slug,
    v.description,
    v.video_url,
    v.thumbnail_url,
    v.platform,
    v.category_id,
    v.status,
    v.featured,
    v.published_at,
    v.created_at,
    v.view_count,
    v.tags,
    vc.name,
    vc.slug,
    vc.color
  FROM videos v
  LEFT JOIN video_categories vc ON v.category_id = vc.id
  WHERE v.status = 'published'
    AND (p_category_slug IS NULL OR vc.slug = p_category_slug)
    AND (p_featured IS NULL OR v.featured = p_featured)
  ORDER BY v.published_at DESC NULLS LAST
  LIMIT p_limit OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to count published videos
CREATE OR REPLACE FUNCTION count_published_videos(
  p_category_slug TEXT DEFAULT NULL,
  p_featured BOOLEAN DEFAULT NULL
)
RETURNS BIGINT AS $$
DECLARE
  result BIGINT;
BEGIN
  SELECT COUNT(*) INTO result
  FROM videos v
  LEFT JOIN video_categories vc ON v.category_id = vc.id
  WHERE v.status = 'published'
    AND (p_category_slug IS NULL OR vc.slug = p_category_slug)
    AND (p_featured IS NULL OR v.featured = p_featured);
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get subscriber count by status
CREATE OR REPLACE FUNCTION get_subscriber_counts()
RETURNS TABLE (
  status TEXT,
  count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    s.status::TEXT,
    COUNT(*)::BIGINT
  FROM subscribers s
  GROUP BY s.status;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get analytics summary
CREATE OR REPLACE FUNCTION get_analytics_summary(p_days INTEGER DEFAULT 30)
RETURNS TABLE (
  event_name TEXT,
  count BIGINT,
  unique_sessions BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ae.event_name,
    COUNT(*)::BIGINT,
    COUNT(DISTINCT ae.session_id)::BIGINT
  FROM analytics_events ae
  WHERE ae.created_at >= NOW() - (p_days || ' days')::INTERVAL
  GROUP BY ae.event_name
  ORDER BY COUNT(*) DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get daily analytics
CREATE OR REPLACE FUNCTION get_daily_analytics(p_days INTEGER DEFAULT 30)
RETURNS TABLE (
  date DATE,
  event_name TEXT,
  count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ae.created_at::DATE,
    ae.event_name,
    COUNT(*)::BIGINT
  FROM analytics_events ae
  WHERE ae.created_at >= NOW() - (p_days || ' days')::INTERVAL
  GROUP BY ae.created_at::DATE, ae.event_name
  ORDER BY ae.created_at::DATE DESC, COUNT(*) DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION is_admin(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION is_super_admin(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION log_admin_action(TEXT, TEXT, UUID, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION increment_video_view(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_video_with_category(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_published_videos(INTEGER, INTEGER, TEXT, BOOLEAN) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION count_published_videos(TEXT, BOOLEAN) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_subscriber_counts() TO authenticated;
GRANT EXECUTE ON FUNCTION get_analytics_summary(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_daily_analytics(INTEGER) TO authenticated;