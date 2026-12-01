-- Enable RLS on all tables
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Admin users: Only admins can read their own record
CREATE POLICY "Admins can read own profile" ON admin_users
  FOR SELECT USING (user_id = auth.uid());

-- Video categories: Public can read, admins can manage
CREATE POLICY "Public can read categories" ON video_categories
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins can manage categories" ON video_categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.role = 'admin'
    )
  );

-- Videos: Public can read published, admins can manage all
CREATE POLICY "Public can read published videos" ON videos
  FOR SELECT USING (status = 'published');

CREATE POLICY "Admins can manage all videos" ON videos
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.role IN ('admin', 'editor')
    )
  );

-- Subscribers: No public access, admins can manage
CREATE POLICY "Admins can manage subscribers" ON subscribers
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.role IN ('admin', 'editor')
    )
  );

-- Contact messages: Public can insert, admins can manage
CREATE POLICY "Public can submit contact messages" ON contact_messages
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Admins can manage contact messages" ON contact_messages
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.role IN ('admin', 'editor')
    )
  );

-- Feedback: Public can insert, admins can manage
CREATE POLICY "Public can submit feedback" ON feedback
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Admins can manage feedback" ON feedback
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.role IN ('admin', 'editor')
    )
  );

-- Notification campaigns: Admins only
CREATE POLICY "Admins can manage campaigns" ON notification_campaigns
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.role IN ('admin', 'editor')
    )
  );

-- Site settings: Public can read, admins can manage
CREATE POLICY "Public can read site settings" ON site_settings
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins can manage site settings" ON site_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.role = 'admin'
    )
  );

-- Analytics events: Public can insert (for tracking), admins can read
CREATE POLICY "Public can insert analytics" ON analytics_events
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Admins can read analytics" ON analytics_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.role IN ('admin', 'editor')
    )
  );

-- Audit logs: Admins only
CREATE POLICY "Admins can read audit logs" ON audit_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.role = 'admin'
    )
  );

CREATE POLICY "System can insert audit logs" ON audit_logs
  FOR INSERT WITH CHECK (TRUE);